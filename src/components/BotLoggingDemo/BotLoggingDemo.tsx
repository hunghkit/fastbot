import React, {useEffect, useState} from 'react';
import {useBotLogging} from '../../store/botLogs/hooks';
import {Bot} from '../../store/botManagement';
import {
  useBotSymbolData,
  useTechnicalAnalysis,
} from '../../hooks/useExchangeData';

interface BotLoggingDemoProps {
  bot: Bot;
  isRunning: boolean;
}

const BotLoggingDemo: React.FC<BotLoggingDemoProps> = ({bot, isRunning}) => {
  const {
    logAnalysis,
    logCalculation,
    logTrade,
    logSystem,
    logStrategy,
    logWarning,
    logError,
  } = useBotLogging(bot.id);

  // Use background service for symbol data
  const {
    symbolData,
    isLoading,
    error,
    forceUpdate,
    isDataFresh,
    price: currentPrice,
    change24h: priceChange24h,
    volume24h,
    technicalIndicators,
  } = useBotSymbolData(bot);

  // Use technical analysis hook
  const {
    hasData: hasTechnicalData,
    indicators,
    trend,
    rsiCondition,
    adxStrength,
    ema21,
    ema34,
    ema50,
    ema89,
    ema200,
    rsi,
    adx,
    supplyLevels,
    demandLevels,
  } = useTechnicalAnalysis(
    bot.exchange.toLowerCase().split('_')[0],
    bot.symbol,
  );

  // Log data updates from background service
  useEffect(() => {
    if (symbolData && isDataFresh) {
      logSystem(
        `📊 Dữ liệu từ background service: ${
          bot.symbol
        } = $${currentPrice.toFixed(2)} (${
          priceChange24h > 0 ? '+' : ''
        }${priceChange24h.toFixed(2)}%)`,
      );
    }
  }, [symbolData, currentPrice, priceChange24h, isDataFresh]);

  // Log technical indicators updates
  useEffect(() => {
    if (hasTechnicalData && indicators) {
      logSystem(
        `📈 Chỉ báo kỹ thuật: EMA21=${ema21?.toFixed(2)}, RSI=${rsi.toFixed(
          1,
        )} (${rsiCondition}), ADX=${adx.toFixed(
          1,
        )} (${adxStrength}), Trend=${trend}`,
      );
    }
  }, [
    hasTechnicalData,
    indicators,
    ema21,
    rsi,
    adx,
    trend,
    rsiCondition,
    adxStrength,
  ]);

  // Log errors from background service
  useEffect(() => {
    if (error) {
      logError(
        `Lỗi từ background service: ${error}`,
        {
          errorCode: 'BACKGROUND_SERVICE_ERROR',
          timestamp: new Date().toISOString(),
        },
        'Background service sẽ thử lại tự động',
      );
    }
  }, [error]);

  useEffect(() => {
    if (!isRunning) return;

    // Log bot startup
    logSystem(`Bot ${bot.name} đã được khởi động thành công`);
    logSystem(`Đang kết nối đến exchange ${bot.exchange.toUpperCase()}...`);
    logSystem(`Kết nối exchange ${bot.exchange.toUpperCase()} thành công`);
    logSystem(`Bắt đầu theo dõi cặp ${bot.symbol}`);
    logSystem(`📡 Background service đang cập nhật dữ liệu cho ${bot.symbol}`);

    // Simulate market analysis with real data from background service
    const analysisInterval = setInterval(() => {
      // Use real data from background service or fallback to random
      const price = currentPrice > 0 ? currentPrice : Math.random() * 100;
      const volume = volume24h > 0 ? volume24h : Math.random() * 1000;
      const trend = priceChange24h > 0 ? 'bullish' : 'bearish';

      logAnalysis(
        `Phân tích thị trường ${bot.symbol} - Giá: $${price.toFixed(2)}`,
        {
          symbol: bot.symbol,
          exchange: bot.exchange,
          price,
          volume,
          trend,
          priceChange24h: priceChange24h,
          timestamp: new Date().toISOString(),
          dataSource: currentPrice > 0 ? 'background_service' : 'simulated',
        },
        `Cặp ${
          bot.symbol
        } trên ${bot.exchange.toUpperCase()}: Giá $${price.toFixed(2)} (${
          priceChange24h > 0 ? '+' : ''
        }${priceChange24h.toFixed(2)}%) với khối lượng $${volume.toFixed(0)}`,
      );

      // Use real technical indicators if available
      if (hasTechnicalData && indicators) {
        logAnalysis(
          `Tính toán chỉ báo kỹ thuật cho ${bot.symbol}`,
          {
            symbol: bot.symbol,
            ema21: ema21?.toFixed(2),
            ema34: ema34?.toFixed(2),
            ema50: ema50?.toFixed(2),
            ema89: ema89?.toFixed(2),
            ema200: ema200?.toFixed(2),
            rsi: rsi.toFixed(1),
            adx: adx.toFixed(1),
            trend,
            rsiCondition,
            adxStrength,
            supplyLevels,
            demandLevels,
            dataSource: 'background_service',
          },
          `${bot.symbol}: EMA34: ${ema34.toFixed(2)}, EMA89: ${ema89.toFixed(
            2,
          )}, EMA200: ${ema200.toFixed(2)}, RSI: ${rsi.toFixed(
            1,
          )} (${rsiCondition}), ADX: ${adx.toFixed(
            1,
          )} (${adxStrength}), Trend: ${trend}`,
        );
      } else {
        // Fallback to simulated indicators if no real data
        const ema21 = price + (Math.random() - 0.5) * 5;
        const ema34 = price + (Math.random() - 0.5) * 5;
        const ema50 = price + (Math.random() - 0.5) * 5;
        const ema89 = price + (Math.random() - 0.5) * 8;
        const ema200 = price + (Math.random() - 0.5) * 12;
        const rsi = Math.random() * 100;

        logAnalysis(
          `Tính toán chỉ báo kỹ thuật cho ${bot.symbol} (simulated)`,
          {
            symbol: bot.symbol,
            ema34: ema34.toFixed(2),
            ema89: ema89.toFixed(2),
            ema200: ema200.toFixed(2),
            rsi: rsi.toFixed(1),
            dataSource: 'simulated',
          },
          `${bot.symbol}: EMA34: ${ema34.toFixed(2)}, EMA89: ${ema89.toFixed(
            2,
          )}, EMA200: ${ema200.toFixed(2)}, RSI: ${rsi.toFixed(1)}`,
        );
      }

      // Strategy evaluation based on real technical indicators from background service
      let signal = 'HOLD';
      let confidence = 0;
      let conditions: any = {};

      if (hasTechnicalData && indicators) {
        conditions = {
          emaAlignment: trend === 'bullish' || trend === 'bearish',
          emaTrend: trend,
          rsiOverbought: rsi > 70,
          rsiOversold: rsi < 30,
          rsiCondition,
          adxStrength,
          strongTrend: adxStrength === 'strong',
          dataSource: 'background_service',
        };

        // Simple strategy logic based on indicators
        if (
          trend === 'bullish' &&
          rsiCondition === 'oversold' &&
          adxStrength === 'strong'
        ) {
          signal = 'BUY';
          confidence = 85;
        } else if (
          trend === 'bearish' &&
          rsiCondition === 'overbought' &&
          adxStrength === 'strong'
        ) {
          signal = 'SELL';
          confidence = 85;
        } else if (trend === 'bullish' && rsiCondition === 'neutral') {
          signal = 'BUY';
          confidence = 60;
        } else if (trend === 'bearish' && rsiCondition === 'neutral') {
          signal = 'SELL';
          confidence = 60;
        } else {
          signal = 'HOLD';
          confidence = 30;
        }
      } else {
        // Fallback to random signal if no technical data
        signal =
          Math.random() > 0.7 ? 'BUY' : Math.random() > 0.5 ? 'SELL' : 'HOLD';
        confidence = Math.random() * 100;
        conditions = {
          emaAlignment: false,
          rsiOverbought: false,
          rsiOversold: false,
          dataSource: 'simulated',
        };
      }

      logStrategy(
        `Đánh giá tín hiệu ${bot.symbol}: ${signal}`,
        {
          symbol: bot.symbol,
          strategy: bot.strategy,
          signal,
          confidence: confidence.toFixed(1),
          conditions,
          technicalIndicators:
            hasTechnicalData && indicators
              ? {
                  ema21,
                  ema34,
                  ema50,
                  ema89,
                  ema200,
                  rsi,
                  adx,
                  trend,
                  rsiCondition,
                  adxStrength,
                  supplyLevels,
                  demandLevels,
                }
              : null,
          dataSource: hasTechnicalData ? 'background_service' : 'simulated',
        },
        `${bot.symbol} (${
          bot.strategy
        }): Tín hiệu ${signal} với độ tin cậy ${confidence.toFixed(1)}%`,
      );

      // Calculate position sizing and risk management
      if (signal !== 'HOLD') {
        const entryPrice = price;
        const riskPerTrade = 2; // 2% risk per trade (from bot settings)
        const accountBalance = 10000; // Simulated account balance

        // Calculate stop loss based on technical levels from background service
        let stopLoss = 0;
        let takeProfit = 0;

        if (
          hasTechnicalData &&
          supplyLevels &&
          demandLevels &&
          supplyLevels.length > 0 &&
          demandLevels.length > 0
        ) {
          if (signal === 'BUY') {
            // Use recent demand level as stop loss
            stopLoss = demandLevels[demandLevels.length - 1];
            // Take profit at recent supply level
            takeProfit = supplyLevels[supplyLevels.length - 1];
          } else {
            // Use recent supply level as stop loss
            stopLoss = supplyLevels[supplyLevels.length - 1];
            // Take profit at recent demand level
            takeProfit = demandLevels[demandLevels.length - 1];
          }
        } else {
          // Fallback to percentage-based levels
          stopLoss = signal === 'BUY' ? price * 0.98 : price * 1.02;
          takeProfit = signal === 'BUY' ? price * 1.05 : price * 0.95;
        }

        const riskAmount = accountBalance * (riskPerTrade / 100);
        const riskPerUnit = Math.abs(entryPrice - stopLoss);
        const positionSize = riskAmount / riskPerUnit;
        const riskReward =
          Math.abs(takeProfit - entryPrice) / Math.abs(stopLoss - entryPrice);

        logCalculation(
          `Tính toán điểm vào lệnh ${signal} cho ${bot.symbol}`,
          {
            symbol: bot.symbol,
            signal,
            entryPrice: entryPrice.toFixed(2),
            stopLoss: stopLoss.toFixed(2),
            takeProfit: takeProfit.toFixed(2),
            riskReward: riskReward.toFixed(2),
            positionSize: positionSize.toFixed(4),
            riskAmount: riskAmount.toFixed(2),
            accountBalance: accountBalance.toFixed(2),
            riskPerTrade: riskPerTrade,
            technicalLevels:
              hasTechnicalData && supplyLevels && demandLevels
                ? {
                    supplyLevels,
                    demandLevels,
                  }
                : null,
            dataSource: hasTechnicalData ? 'background_service' : 'simulated',
          },
          `${bot.symbol} ${signal}: Entry: $${entryPrice.toFixed(
            2,
          )}, SL: $${stopLoss.toFixed(2)}, TP: $${takeProfit.toFixed(
            2,
          )}, Size: ${positionSize.toFixed(4)}, R:R: ${riskReward.toFixed(
            2,
          )}:1`,
        );
      }

      // Simulate occasional trades
      if (Math.random() > 0.9) {
        const tradeType = Math.random() > 0.5 ? 'BUY' : 'SELL';
        const amount = Math.random() * 1000;
        const tradePrice = price;

        logTrade(
          `Thực hiện giao dịch ${tradeType} ${bot.symbol}`,
          {
            symbol: bot.symbol,
            exchange: bot.exchange,
            type: tradeType,
            amount: amount.toFixed(2),
            price: tradePrice.toFixed(2),
            totalValue: (amount * tradePrice).toFixed(2),
            timestamp: new Date().toISOString(),
          },
          `${
            bot.symbol
          } trên ${bot.exchange.toUpperCase()}: Giao dịch ${tradeType} ${amount.toFixed(
            2,
          )} đơn vị tại giá $${tradePrice.toFixed(2)}`,
        );
      }

      // Simulate occasional warnings
      if (Math.random() > 0.95) {
        const warnings = [
          `Khối lượng giao dịch ${bot.symbol} thấp bất thường`,
          `Biến động giá ${bot.symbol} cao, cần thận trọng`,
          `RSI của ${bot.symbol} ở mức cực trị`,
          `EMA của ${bot.symbol} đang phân kỳ`,
        ];
        const warning = warnings[Math.floor(Math.random() * warnings.length)];

        logWarning(
          warning,
          {
            severity: 'medium',
            timestamp: new Date().toISOString(),
          },
          'Cần theo dõi và đánh giá lại chiến lược',
        );
      }

      // Simulate occasional errors
      if (Math.random() > 0.98) {
        const errors = [
          `Lỗi kết nối API ${bot.exchange.toUpperCase()}`,
          `Không thể lấy dữ liệu giá ${bot.symbol}`,
          `Lỗi tính toán chỉ báo kỹ thuật cho ${bot.symbol}`,
          `Lỗi đặt lệnh ${bot.symbol}`,
        ];
        const error = errors[Math.floor(Math.random() * errors.length)];

        logError(
          error,
          {
            errorCode: Math.floor(Math.random() * 1000),
            timestamp: new Date().toISOString(),
          },
          'Bot sẽ thử lại sau 30 giây',
        );
      }
    }, 60000); // Log every 5 seconds (cache handles rate limiting)

    return () => {
      clearInterval(analysisInterval);
    };
  }, [
    bot,
    isRunning,
    currentPrice,
    priceChange24h,
    volume24h,
    hasTechnicalData,
    indicators,
    ema34,
    ema89,
    ema200,
    rsi,
    adx,
    trend,
    rsiCondition,
    adxStrength,
    supplyLevels,
    demandLevels,
    logAnalysis,
    logCalculation,
    logTrade,
    logSystem,
    logStrategy,
    logWarning,
    logError,
  ]);

  return null; // This component doesn't render anything
};

export default BotLoggingDemo;
