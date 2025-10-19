import React, {useState} from 'react';
import {View, StyleSheet, ScrollView, TouchableOpacity} from 'react-native';
import Text from '../Text/Text';
import {Icon} from '../Icon';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import {useTechnicalAnalysis} from '../../hooks/useExchangeData';
import OHLCVDataInfo from './OHLCVDataInfo';

interface TechnicalIndicatorsDisplayProps {
  exchangeId: string;
  symbol: string;
  bot?: any; // Bot data for Entry/SL/TP levels
}

const TechnicalIndicatorsDisplay: React.FC<TechnicalIndicatorsDisplayProps> = ({
  exchangeId,
  symbol,
  bot,
}) => {
  // Helper function to extract exchange key from exchange ID
  const getExchangeKey = (exchangeId: string) => {
    return exchangeId.split('_')[0];
  };

  const exchangeKey = getExchangeKey(exchangeId);
  const {
    hasData,
    indicators,
    trend,
    rsiCondition,
    adxStrength,
    ema21,
    ema50,
    ema34,
    ema89,
    ema200,
    rsi,
    adx,
    supplyLevels,
    demandLevels,
  } = useTechnicalAnalysis(exchangeId, symbol, bot?.settings);

  if (!hasData || !indicators) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Icon name="trending-up" size={20} color={COLORS.primaryColor} />
          <Text font="bold" size={16} color="white" marginLeft={8 * scaleW}>
            Chỉ báo kỹ thuật
          </Text>
        </View>
        <View style={styles.noDataContainer}>
          <Icon name="alert-circle" size={24} color={COLORS.textDescription} />
          <Text size={14} color={COLORS.textDescription} marginTop={8 * scaleH}>
            Đang tải dữ liệu OHLCV...
          </Text>
          <Text size={12} color={COLORS.textDescription} marginTop={4 * scaleH}>
            Symbol: {symbol} | Exchange: {exchangeKey}
          </Text>
        </View>
      </View>
    );
  }

  const getTrendColor = (trendType: string) => {
    switch (trendType) {
      case 'bullish':
        return COLORS.textGreen;
      case 'bearish':
        return COLORS.warning;
      case 'sideways':
        return COLORS.textYellow;
      default:
        return COLORS.textDescription;
    }
  };

  const getTrendIcon = (trendType: string) => {
    switch (trendType) {
      case 'bullish':
        return 'trending-up';
      case 'bearish':
        return 'trending-down';
      case 'sideways':
        return 'trending-up'; // Fallback to trending-up for sideways
      default:
        return 'trending-up';
    }
  };

  const getRSIColor = (condition: string) => {
    switch (condition) {
      case 'overbought':
        return COLORS.warning;
      case 'oversold':
        return COLORS.textGreen;
      case 'neutral':
        return COLORS.textDescription;
      default:
        return COLORS.textDescription;
    }
  };

  const getADXColor = (strength: string) => {
    switch (strength) {
      case 'strong':
        return COLORS.textGreen;
      case 'moderate':
        return COLORS.textYellow;
      case 'weak':
        return COLORS.warning;
      default:
        return COLORS.textDescription;
    }
  };

  const getRSIText = (condition: string) => {
    switch (condition) {
      case 'overbought':
        return 'Quá mua';
      case 'oversold':
        return 'Quá bán';
      case 'neutral':
        return 'Trung tính';
      default:
        return 'Không xác định';
    }
  };

  const getADXText = (strength: string) => {
    switch (strength) {
      case 'strong':
        return 'Mạnh';
      case 'moderate':
        return 'Trung bình';
      case 'weak':
        return 'Yếu';
      default:
        return 'Không xác định';
    }
  };

  const getTrendText = (trendType: string) => {
    switch (trendType) {
      case 'bullish':
        return 'Tăng';
      case 'bearish':
        return 'Giảm';
      case 'sideways':
        return 'Đi ngang';
      default:
        return 'Không xác định';
    }
  };

  // Format price helper function
  const formatPrice = (price: number): string => {
    if (price === 0 || !price) return 'N/A';

    // Determine decimal places based on price range
    if (price >= 1000) {
      return `$${price.toFixed(2)}`;
    } else if (price >= 1) {
      return `$${price.toFixed(4)}`;
    } else if (price >= 0.01) {
      return `$${price.toFixed(6)}`;
    } else {
      return `$${price.toFixed(8)}`;
    }
  };

  // Generate takeProfitLevels based on takeProfitCount
  const generateTakeProfitLevels = (
    takeProfitCount: number,
    riskPercent: number,
  ) => {
    const levels = [];

    for (let i = 1; i <= takeProfitCount; i++) {
      const ratio = i; // 1R, 2R, 3R, etc.
      const percent = ratio * riskPercent; // Calculate percentage from risk

      levels.push({
        id: i.toString(),
        percent: percent,
        ratio: ratio,
      });
    }

    return levels;
  };

  // Calculate bot trading levels
  const calculateBotLevels = () => {
    if (!bot?.settings || !indicators?.currentPrice) {
      return {
        entryPrice: null,
        stopLoss: null,
        takeProfitLevels: [],
        direction: 'LONG',
      };
    }

    const currentPrice = indicators.currentPrice;
    const settings = bot.settings;

    // Calculate entry price based on strategy
    let entryPrice = currentPrice;

    if (settings.strategyType === 'Trend' && ema21 && ema21 > 0) {
      // For Trend strategy, entry should be near EMA21
      const ema21Distance = Math.abs(currentPrice - ema21);
      const ema21Percent = (ema21Distance / ema21) * 100;

      // If price is too far from EMA21 (>2%), adjust entry to be closer
      if (ema21Percent > 2) {
        if (currentPrice > ema21) {
          // Price above EMA21 - entry slightly above EMA21
          entryPrice = ema21 * 1.005; // 0.5% above EMA21
        } else {
          // Price below EMA21 - entry slightly below EMA21
          entryPrice = ema21 * 0.995; // 0.5% below EMA21
        }
      } else {
        // Price is close to EMA21, use current price
        entryPrice = currentPrice;
      }

      console.log('🎯 Trend Strategy Entry Calculation:', {
        currentPrice,
        ema21,
        ema21Distance,
        ema21Percent: ema21Percent.toFixed(2) + '%',
        calculatedEntry: entryPrice,
        strategy: 'Trend',
      });
    } else {
      // For other strategies, use current price
      entryPrice = currentPrice;
    }

    // Calculate stop loss based on risk per trade
    const riskPercent = settings.riskPerTrade || 2;

    // Generate takeProfitLevels based on takeProfitCount
    const takeProfitCount = settings.takeProfitCount || 2;
    const generatedTPLevels = generateTakeProfitLevels(
      takeProfitCount,
      riskPercent,
    );

    // Calculate take profit levels first to determine direction
    // Calculate risk amount in price units
    const riskAmount = entryPrice * (riskPercent / 100);

    const takeProfitLevels = generatedTPLevels.map((tp: any) => ({
      id: tp.id,
      percent: tp.percent,
      ratio: tp.ratio,
      price: entryPrice + tp.ratio * riskAmount, // TP = Entry + (Ratio * Risk)
    }));

    return {
      entryPrice,
      stopLoss: null, // Will be calculated based on signal
      takeProfitLevels,
      direction: 'LONG', // Will be updated based on signal
    };
  };

  const botLevels = calculateBotLevels();

  // Calculate trading signal and analysis
  const calculateTradingSignal = () => {
    if (!indicators || !botLevels.entryPrice) {
      return {
        signal: 'WAIT',
        signalText: 'Chờ đợi',
        signalColor: COLORS.textDescription,
        analysis: 'Đang phân tích dữ liệu...',
        reasons: [],
      };
    }

    const reasons: string[] = [];
    let bullishSignals = 0;
    let bearishSignals = 0;

    // EMA Analysis - Trend Following Strategy
    const emaPeriods = bot?.settings?.emaSettings || [21, 50, 89, 200];

    if (emaPeriods.includes(21) && emaPeriods.includes(50)) {
      // Trend Following strategy: EMA 21 vs EMA 50 là tín hiệu chính
      if (ema21 > ema50) {
        bullishSignals++;
        reasons.push('EMA 21 > EMA 50 (Tín hiệu tăng chính)');

        // Check if price is near EMA21 for entry confirmation
        const currentPrice = indicators?.currentPrice || 0;
        const ema21Distance = Math.abs(currentPrice - ema21);
        const ema21Percent = (ema21Distance / ema21) * 100;

        if (currentPrice > ema21 && ema21Percent <= 2) {
          bullishSignals++;
          reasons.push(
            `Giá trên EMA21 và gần EMA21 (${ema21Percent.toFixed(1)}%)`,
          );
        } else if (ema21Percent > 2) {
          reasons.push(
            `Giá quá xa EMA21 (${ema21Percent.toFixed(1)}%) - Chờ pullback`,
          );
        }

        // EMA 89 và 200 để tham khảo
        if (ema50 > ema89 && ema89 > ema200) {
          bullishSignals++;
          reasons.push('EMA 50 > EMA 89 > EMA 200 (Xác nhận xu hướng tăng)');
        } else if (ema50 < ema89 || ema89 < ema200) {
          reasons.push('EMA 89/200 không đồng thuận (Cảnh báo)');
        }
      } else if (ema21 < ema50) {
        bearishSignals++;
        reasons.push('EMA 21 < EMA 50 (Tín hiệu giảm chính)');

        // Check if price is near EMA21 for entry confirmation
        const currentPrice = indicators?.currentPrice || 0;
        const ema21Distance = Math.abs(currentPrice - ema21);
        const ema21Percent = (ema21Distance / ema21) * 100;

        if (currentPrice < ema21 && ema21Percent <= 2) {
          bearishSignals++;
          reasons.push(
            `Giá dưới EMA21 và gần EMA21 (${ema21Percent.toFixed(1)}%)`,
          );
        } else if (ema21Percent > 2) {
          reasons.push(
            `Giá quá xa EMA21 (${ema21Percent.toFixed(1)}%) - Chờ pullback`,
          );
        }

        // EMA 89 và 200 để tham khảo
        if (ema50 < ema89 && ema89 < ema200) {
          bearishSignals++;
          reasons.push('EMA 50 < EMA 89 < EMA 200 (Xác nhận xu hướng giảm)');
        } else if (ema50 > ema89 || ema89 > ema200) {
          reasons.push('EMA 89/200 không đồng thuận (Cảnh báo)');
        }
      } else {
        reasons.push('EMA 21 ≈ EMA 50 (Thị trường sideways)');
      }
    } else {
      // Default EMA analysis
      if (ema21 > ema50 && ema50 > ema89 && ema89 > ema200) {
        bullishSignals++;
        reasons.push('EMA 21 > EMA 50 > EMA 89 > EMA 200 (Xu hướng tăng)');
      } else if (ema21 < ema50 && ema50 < ema89 && ema89 < ema200) {
        bearishSignals++;
        reasons.push('EMA 21 < EMA 50 < EMA 89 < EMA 200 (Xu hướng giảm)');
      }
    }

    // RSI Analysis
    if (rsi < 30) {
      bullishSignals++;
      reasons.push(`RSI ${rsi.toFixed(1)} - Quá bán (Cơ hội mua)`);
    } else if (rsi > 70) {
      bearishSignals++;
      reasons.push(`RSI ${rsi.toFixed(1)} - Quá mua (Cảnh báo bán)`);
    } else if (rsi > 50) {
      bullishSignals++;
      reasons.push(`RSI ${rsi.toFixed(1)} - Momentum tích cực`);
    } else {
      bearishSignals++;
      reasons.push(`RSI ${rsi.toFixed(1)} - Momentum tiêu cực`);
    }

    // ADX Analysis
    if (adx > 25) {
      if (trend === 'bullish') {
        bullishSignals++;
        reasons.push(`ADX ${adx.toFixed(1)} - Xu hướng tăng mạnh`);
      } else if (trend === 'bearish') {
        bearishSignals++;
        reasons.push(`ADX ${adx.toFixed(1)} - Xu hướng giảm mạnh`);
      }
    } else {
      reasons.push(`ADX ${adx.toFixed(1)} - Xu hướng yếu`);
    }

    // Grid Strategy Analysis - Updated theo yêu cầu: TP theo space với %, lệnh chỉ rải trong 1 khoảng giá, SL ở bên ngoài khoảng giá
    if (bot?.settings?.strategyType === 'Grid') {
      const currentPrice = indicators.currentPrice;
      const gridSpacing = bot.settings?.gridSpacing || 1; // Default 1% spacing
      const gridLevels = bot.settings?.gridLevels || 5; // Default 5 levels
      const gridRangePercent = bot.settings?.gridRangePercent || 3; // Khoảng giá grid (3% mặc định)

      // Tính toán khoảng giá grid xung quanh current price
      const gridRangeUpper = currentPrice * (1 + gridRangePercent / 100);
      const gridRangeLower = currentPrice * (1 - gridRangePercent / 100);

      // Tính toán các mức grid trong khoảng giá
      const gridLevelsAbove = [];
      const gridLevelsBelow = [];

      // Chỉ hiển thị 3 mức gần nhất
      const maxDisplayLevels = 3;
      const actualLevels = Math.min(gridLevels, maxDisplayLevels);

      // Tạo các mức grid trong khoảng giá
      for (let i = 1; i <= actualLevels; i++) {
        const upperLevel = currentPrice * (1 + (gridSpacing * i) / 100);
        const lowerLevel = currentPrice * (1 - (gridSpacing * i) / 100);

        // Chỉ thêm mức nếu nằm trong khoảng giá grid
        if (upperLevel <= gridRangeUpper) {
          gridLevelsAbove.push(upperLevel);
        }
        if (lowerLevel >= gridRangeLower) {
          gridLevelsBelow.push(lowerLevel);
        }
      }

      // Tính toán TP levels theo space với % - TP sẽ theo khoảng cách grid spacing
      const gridTPLevels = [];

      // TP cho các lệnh BUY (grid levels below)
      for (let i = 0; i < gridLevelsBelow.length; i++) {
        const buyPrice = gridLevelsBelow[i];
        const tpSpacing = gridSpacing; // TP theo cùng spacing với grid
        const tpPrice = buyPrice * (1 + tpSpacing / 100); // TP = Buy Price + Grid Spacing %
        const tpPercent = tpSpacing;

        gridTPLevels.push({
          id: `tp_buy_${i + 1}`,
          price: tpPrice,
          ratio: tpPercent / 100,
          percent: tpPercent,
          type: 'BUY_TP',
          buyPrice: buyPrice,
        });
      }

      // TP cho các lệnh SELL (grid levels above)
      for (let i = 0; i < gridLevelsAbove.length; i++) {
        const sellPrice = gridLevelsAbove[i];
        const tpSpacing = gridSpacing; // TP theo cùng spacing với grid
        const tpPrice = sellPrice * (1 - tpSpacing / 100); // TP = Sell Price - Grid Spacing %
        const tpPercent = tpSpacing;

        gridTPLevels.push({
          id: `tp_sell_${i + 1}`,
          price: tpPrice,
          ratio: tpPercent / 100,
          percent: tpPercent,
          type: 'SELL_TP',
          sellPrice: sellPrice,
        });
      }

      // SL levels - Đặt ở bên ngoài khoảng giá grid
      const gridSLLevels = [];
      const slDistancePercent = bot.settings?.gridSLDistancePercent || 2; // Khoảng cách SL từ grid range

      // SL cho BUY orders - ở dưới grid range
      const buySLPrice = gridRangeLower * (1 - slDistancePercent / 100);
      gridSLLevels.push({
        id: 'sl_buy',
        price: buySLPrice,
        ratio: slDistancePercent / 100,
        percent: slDistancePercent,
        type: 'BUY_SL',
        description: `SL cho BUY orders (${slDistancePercent}% dưới grid range)`,
      });

      // SL cho SELL orders - ở trên grid range
      const sellSLPrice = gridRangeUpper * (1 + slDistancePercent / 100);
      gridSLLevels.push({
        id: 'sl_sell',
        price: sellSLPrice,
        ratio: slDistancePercent / 100,
        percent: slDistancePercent,
        type: 'SELL_SL',
        description: `SL cho SELL orders (${slDistancePercent}% trên grid range)`,
      });

      reasons.push(
        `Grid Strategy: ${gridLevels} levels, ${gridSpacing}% spacing`,
      );
      reasons.push(
        `Khoảng giá: ${gridRangePercent}% (${formatPrice(
          gridRangeLower,
        )} - ${formatPrice(gridRangeUpper)})`,
      );
      reasons.push(
        `TP theo space: ${gridSpacing}%, SL ngoài khoảng: ${slDistancePercent}%`,
      );

      // For Grid strategy, always show as ready
      return {
        signal: 'GRID',
        signalText: 'Chiến lược Grid',
        signalColor: COLORS.primaryColor,
        analysis: `Grid ${gridLevels} mức, khoảng cách ${gridSpacing}%, TP theo space, SL ngoài khoảng`,
        reasons: reasons.slice(0, 3),
        gridLevelsAbove,
        gridLevelsBelow,
        gridTPLevels,
        gridSLLevels,
        actualLevels,
        totalGridLevels: gridLevels,
        gridRangeUpper,
        gridRangeLower,
        gridRangePercent,
      };
    }

    // Supply/Demand Analysis
    const currentPrice = indicators.currentPrice;
    const nearestSupply = supplyLevels[0];
    const nearestDemand = demandLevels[0];

    if (nearestSupply && currentPrice > nearestSupply * 0.98) {
      bearishSignals++;
      reasons.push(`Gần mức kháng cự ${formatPrice(nearestSupply)}`);
    }

    if (nearestDemand && currentPrice < nearestDemand * 1.02) {
      bullishSignals++;
      reasons.push(`Gần mức hỗ trợ ${formatPrice(nearestDemand)}`);
    }

    // Determine final signal
    let signal: 'BUY' | 'SELL' | 'WAIT' = 'WAIT';
    let signalText = 'Chờ đợi';
    let signalColor = COLORS.textDescription;
    let analysis = '';

    if (bullishSignals > bearishSignals && bullishSignals >= 2) {
      signal = 'BUY';
      signalText = 'Tín hiệu MUA';
      signalColor = COLORS.textGreen;
      analysis = `Có ${bullishSignals} tín hiệu tích cực, ${bearishSignals} tín hiệu tiêu cực`;
    } else if (bearishSignals > bullishSignals && bearishSignals >= 2) {
      signal = 'SELL';
      signalText = 'Tín hiệu BÁN';
      signalColor = COLORS.warning;
      analysis = `Có ${bearishSignals} tín hiệu tiêu cực, ${bullishSignals} tín hiệu tích cực`;
    } else {
      analysis = `Tín hiệu cân bằng: ${bullishSignals} tích cực, ${bearishSignals} tiêu cực`;
    }

    return {
      signal,
      signalText,
      signalColor,
      analysis,
      reasons: reasons.slice(0, 3), // Show top 3 reasons
    };
  };

  const tradingSignal = calculateTradingSignal();
  // Grid segmented tabs to keep UI aligned
  const [gridTab, setGridTab] = useState<'overview' | 'levels' | 'tp' | 'sl'>(
    'overview',
  );

  // Update bot levels based on signal direction
  const updateBotLevelsForSignal = () => {
    if (!botLevels.entryPrice || !bot?.settings) {
      return botLevels;
    }

    const entryPrice = botLevels.entryPrice;
    const riskPercent = bot.settings.riskPerTrade || 2;
    const direction = tradingSignal.signal;

    // Calculate risk amount in price units
    const riskAmount = entryPrice * (riskPercent / 100);

    let stopLoss: number;
    let takeProfitLevels: any[];
    let dcaLevels: any[] = [];

    // Generate takeProfitLevels based on takeProfitCount
    const takeProfitCount = bot.settings.takeProfitCount || 2;
    const generatedTPLevels = generateTakeProfitLevels(
      takeProfitCount,
      riskPercent,
    );

    // Calculate custom Stop Loss if enabled
    if (bot.settings.stopLossMode === 'price' && bot.settings.stopLossPrice) {
      stopLoss = bot.settings.stopLossPrice;
      console.log('🔧 Fixed Price SL:', {
        stopLossMode: bot.settings.stopLossMode,
        stopLossPrice: bot.settings.stopLossPrice,
        calculatedStopLoss: stopLoss,
      });
    } else if (
      bot.settings.stopLossMode === 'supply_demand' &&
      bot.settings.stopLossSupplyDemandEnabled
    ) {
      // Use supply/demand levels for SL
      if (direction === 'SELL') {
        // For SHORT: use nearest supply level above entry
        const nearestSupply = supplyLevels.find(
          (level: number) => level > entryPrice,
        );
        stopLoss = nearestSupply || entryPrice + riskAmount;
      } else {
        // For LONG: use nearest demand level below entry
        const nearestDemand = demandLevels.find(
          (level: number) => level < entryPrice,
        );
        stopLoss = nearestDemand || entryPrice - riskAmount;
      }
      console.log('🔧 Supply/Demand SL:', {
        stopLossMode: bot.settings.stopLossMode,
        direction,
        stopLoss,
        supplyLevels,
        demandLevels,
      });
    } else {
      // Default risk-based SL
      if (direction === 'SELL') {
        stopLoss = entryPrice + riskAmount; // SL above entry for short
      } else {
        stopLoss = entryPrice - riskAmount; // SL below entry for long
      }
      console.log('🔧 Risk-based SL:', {
        stopLossMode: bot.settings.stopLossMode,
        direction,
        entryPrice,
        riskAmount,
        stopLoss,
      });
    }

    // Calculate DCA levels if enabled
    if (bot.settings.dcaEnabled && bot.settings.dcaLevels) {
      const dcaLevelCount = bot.settings.dcaLevels;
      const dcaStepPercent = bot.settings.dcaStepPercent || 2;

      for (let i = 1; i <= dcaLevelCount; i++) {
        let dcaPrice: number;

        if (bot.settings.dcaMode === 'price' && bot.settings.dcaPrice) {
          // Fixed price DCA
          dcaPrice = bot.settings.dcaPrice;
        } else if (
          bot.settings.dcaMode === 'percentage' &&
          bot.settings.dcaPercentage
        ) {
          // Percentage DCA
          if (direction === 'SELL') {
            dcaPrice =
              entryPrice * (1 + (bot.settings.dcaPercentage / 100) * i);
          } else {
            dcaPrice =
              entryPrice * (1 - (bot.settings.dcaPercentage / 100) * i);
          }
        } else {
          // Default step-based DCA
          if (direction === 'SELL') {
            dcaPrice = entryPrice * (1 + (dcaStepPercent / 100) * i);
          } else {
            dcaPrice = entryPrice * (1 - (dcaStepPercent / 100) * i);
          }
        }

        dcaLevels.push({
          id: `dca_${i}`,
          level: i,
          price: dcaPrice,
          percent: Math.abs(((dcaPrice - entryPrice) / entryPrice) * 100),
        });
      }
    }

    if (direction === 'SELL') {
      // SHORT position
      stopLoss = entryPrice + riskAmount; // SL above entry for short
      takeProfitLevels = generatedTPLevels.map((tp: any) => ({
        id: tp.id,
        percent: tp.percent,
        ratio: tp.ratio,
        price: entryPrice - tp.ratio * riskAmount, // TP below entry for short
      }));

      console.log('🔴 SHORT Position Calculation:', {
        entryPrice,
        riskPercent,
        riskAmount,
        stopLoss,
        takeProfitLevels,
        dcaLevels,
        direction: 'SHORT',
      });
    } else {
      // LONG position (BUY or WAIT)
      stopLoss = entryPrice - riskAmount; // SL below entry for long
      takeProfitLevels = generatedTPLevels.map((tp: any) => ({
        id: tp.id,
        percent: tp.percent,
        ratio: tp.ratio,
        price: entryPrice + tp.ratio * riskAmount, // TP above entry for long
      }));

      console.log('🟢 LONG Position Calculation:', {
        entryPrice,
        riskPercent,
        riskAmount,
        stopLoss,
        takeProfitLevels,
        dcaLevels,
        direction: 'LONG',
      });
    }

    return {
      ...botLevels,
      stopLoss,
      takeProfitLevels: takeProfitLevels.sort((a, b) => {
        // For SHORT: sort TP levels in descending order (highest TP first)
        // For LONG: sort TP levels in ascending order (lowest TP first)
        return direction === 'SELL' ? b.price - a.price : a.price - b.price;
      }),
      dcaLevels,
      direction: direction === 'SELL' ? 'SHORT' : 'LONG',
    };
  };

  const finalBotLevels = updateBotLevelsForSignal();

  // Create Order Function - To be integrated later
  const createOrder = (orderData: {
    entryPrice: number;
    stopLoss: number;
    takeProfitLevels: Array<{id: string; price: number; ratio: number}>;
    dcaLevels?: Array<{id: string; price: number; level: number}>;
    direction: 'LONG' | 'SHORT';
    symbol: string;
    exchange: string;
    volume: number;
    orderType: string;
  }) => {
    console.log('📋 Create Order Data:', {
      symbol: orderData.symbol,
      exchange: orderData.exchange,
      direction: orderData.direction,
      entryPrice: orderData.entryPrice,
      stopLoss: orderData.stopLoss,
      takeProfitLevels: orderData.takeProfitLevels,
      dcaLevels: orderData.dcaLevels,
      volume: orderData.volume,
      orderType: orderData.orderType,
    });

    // TODO: Integrate with actual order creation logic
    // This function will be implemented later for actual trading integration

    return {
      success: true,
      orderId: `order_${Date.now()}`,
      message: 'Order created successfully (placeholder)',
    };
  };

  // Generate order data from bot levels
  const generateOrderData = () => {
    if (!bot || !finalBotLevels.entryPrice || !finalBotLevels.stopLoss) {
      return null;
    }

    return {
      entryPrice: finalBotLevels.entryPrice,
      stopLoss: finalBotLevels.stopLoss,
      takeProfitLevels: finalBotLevels.takeProfitLevels.map((tp: any) => ({
        id: tp.id,
        price: tp.price,
        ratio: tp.ratio,
      })),
      dcaLevels: (finalBotLevels as any).dcaLevels?.map((dca: any) => ({
        id: dca.id,
        price: dca.price,
        level: dca.level,
      })),
      direction: finalBotLevels.direction as 'LONG' | 'SHORT',
      symbol: bot.symbol,
      exchange: bot.exchange,
      volume:
        bot.settings?.fixedVolume || bot.settings?.percentAllocation || 100,
      orderType: bot.settings?.orderType || 'Market',
    };
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Icon name="trending-up" size={20} color={COLORS.primaryColor} />
        <Text font="bold" size={16} color="white" marginLeft={8 * scaleW}>
          Chỉ báo kỹ thuật
        </Text>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Icon name="bar-chart-2" size={16} color={COLORS.textDescription} />
          <Text font="medium" size={14} color="white" marginLeft={6 * scaleW}>
            Phân tích xu hướng
          </Text>
        </View>

        <View style={styles.trendContainer}>
          <View style={styles.trendItem}>
            <Icon
              name={getTrendIcon(trend)}
              size={18}
              color={getTrendColor(trend)}
            />
            <Text
              font="bold"
              size={16}
              color={getTrendColor(trend)}
              marginLeft={6 * scaleW}>
              {getTrendText(trend)}
            </Text>
          </View>
          <Text size={12} color={COLORS.textDescription} marginTop={4 * scaleH}>
            Dựa trên EMA 21 vs EMA 50 (chính), EMA 89/200 (tham khảo)
          </Text>
        </View>
      </View>
      {/* Bot Trading Levels */}
      {bot && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="target" size={16} color={COLORS.textDescription} />
            <Text font="medium" size={14} color="white" marginLeft={6 * scaleW}>
              Mức giao dịch Bot
            </Text>
          </View>

          {/* Trading Signal */}
          <View style={styles.signalContainer}>
            <View style={styles.signalHeader}>
              <Icon
                name={
                  tradingSignal.signal === 'BUY'
                    ? 'trending-up'
                    : tradingSignal.signal === 'SELL'
                    ? 'trending-down'
                    : 'pause'
                }
                size={18}
                color={tradingSignal.signalColor}
              />
              <Text
                font="bold"
                size={16}
                color={tradingSignal.signalColor}
                marginLeft={8 * scaleW}>
                {tradingSignal.signalText}
              </Text>
            </View>

            <Text
              size={12}
              color={COLORS.textDescription}
              marginTop={4 * scaleH}>
              {tradingSignal.analysis}
            </Text>

            {/* Signal Reasons */}
            {tradingSignal.reasons.length > 0 && (
              <View style={styles.reasonsContainer}>
                <Text
                  size={11}
                  color={COLORS.textDescription}
                  marginBottom={4 * scaleH}>
                  Lý do phân tích:
                </Text>
                {tradingSignal.reasons.map((reason: string, index: number) => (
                  <View key={index} style={styles.reasonItem}>
                    <Icon
                      name="check-circle"
                      size={10}
                      color={COLORS.textGreen}
                    />
                    <Text
                      size={10}
                      color={COLORS.textDescription}
                      marginLeft={6 * scaleW}
                      style={{flex: 1}}>
                      {reason}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Grid Levels for Grid Strategy */}
          {tradingSignal.signal === 'GRID' && (
            <View style={styles.tradingLevelsContainer}>
              {/* Segmented tabs inside Grid section */}
              <View style={styles.tabsContainer}>
                <TouchableOpacity
                  style={[
                    styles.tab,
                    gridTab === 'overview' && styles.activeTab,
                  ]}
                  onPress={() => setGridTab('overview')}>
                  <Text
                    size={12}
                    color={
                      gridTab === 'overview' ? 'white' : COLORS.textDescription
                    }
                    marginLeft={4 * scaleW}>
                    Tổng quan
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.tab, gridTab === 'levels' && styles.activeTab]}
                  onPress={() => setGridTab('levels')}>
                  <Text
                    size={12}
                    color={
                      gridTab === 'levels' ? 'white' : COLORS.textDescription
                    }
                    marginLeft={4 * scaleW}>
                    Sell/Buy
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.tab, gridTab === 'tp' && styles.activeTab]}
                  onPress={() => setGridTab('tp')}>
                  <Text
                    size={12}
                    color={gridTab === 'tp' ? 'white' : COLORS.textDescription}
                    marginLeft={4 * scaleW}>
                    TP Levels
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.tab, gridTab === 'sl' && styles.activeTab]}
                  onPress={() => setGridTab('sl')}>
                  <Text
                    size={12}
                    color={gridTab === 'sl' ? 'white' : COLORS.textDescription}
                    marginLeft={4 * scaleW}>
                    SL Levels
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Grid content per tab */}
              {tradingSignal.gridLevelsAbove && gridTab === 'overview' && (
                <>
                  <View style={styles.tradingLevelItem}>
                    <View style={styles.levelIndicator}>
                      <View
                        style={[
                          styles.levelBar,
                          {backgroundColor: COLORS.primaryColor},
                        ]}
                      />
                    </View>
                    <Text font="medium" size={12} color="white">
                      Grid Strategy - TP theo space, SL ngoài khoảng: Khoảng
                      giá: {tradingSignal.gridRangePercent || 3}% | Hiển thị{' '}
                      {tradingSignal.actualLevels || 3} mức gần nhất
                    </Text>
                  </View>

                  {/* Grid Range Display */}
                  <View style={styles.tradingLevelItem}>
                    <View style={styles.levelIndicator}>
                      <View
                        style={[
                          styles.levelBar,
                          {backgroundColor: COLORS.primaryColor},
                        ]}
                      />
                    </View>
                    <Text font="medium" size={12} color="white">
                      Grid Range:
                    </Text>
                    <View style={{flex: 1, alignItems: 'flex-end'}}>
                      <Text font="medium" size={12} color="white">
                        {formatPrice(tradingSignal.gridRangeLower || 0)} -{' '}
                        {formatPrice(tradingSignal.gridRangeUpper || 0)}
                      </Text>
                      <Text size={10} color={COLORS.textDescription}>
                        ±{tradingSignal.gridRangePercent || 3}%
                      </Text>
                    </View>
                  </View>

                  {/* Grid Above (Sell Levels) */}
                  {tradingSignal.gridLevelsAbove.map(
                    (level: number, index: number) => (
                      <View
                        key={`grid_above_${index}`}
                        style={styles.tradingLevelItem}>
                        <View style={styles.levelIndicator}>
                          <View
                            style={[
                              styles.levelBar,
                              {backgroundColor: COLORS.warning},
                            ]}
                          />
                        </View>
                        <Text font="medium" size={12} color="white">
                          Sell {index + 1}:
                        </Text>
                        <View style={{flex: 1, alignItems: 'flex-end'}}>
                          <Text font="medium" size={12} color="white">
                            {formatPrice(level)}
                          </Text>
                          <Text size={10} color={COLORS.warning}>
                            +
                            {(
                              ((level - indicators.currentPrice) /
                                indicators.currentPrice) *
                              100
                            ).toFixed(1)}
                            %
                          </Text>
                        </View>
                      </View>
                    ),
                  )}

                  {/* Current Price */}
                  <View style={styles.tradingLevelItem}>
                    <View style={styles.levelIndicator}>
                      <View
                        style={[
                          styles.levelBar,
                          {backgroundColor: COLORS.primaryColor},
                        ]}
                      />
                    </View>
                    <Text font="medium" size={12} color="white">
                      Current:
                    </Text>
                    <View style={{flex: 1, alignItems: 'flex-end'}}>
                      <Text font="medium" size={12} color="white">
                        {formatPrice(indicators.currentPrice)}
                      </Text>
                      <Text size={10} color={COLORS.textDescription}>
                        Center
                      </Text>
                    </View>
                  </View>

                  {/* Grid Below (Buy Levels) */}
                  {tradingSignal.gridLevelsBelow.map(
                    (level: number, index: number) => (
                      <View
                        key={`grid_below_${index}`}
                        style={styles.tradingLevelItem}>
                        <View style={styles.levelIndicator}>
                          <View
                            style={[
                              styles.levelBar,
                              {backgroundColor: COLORS.textGreen},
                            ]}
                          />
                        </View>
                        <Text font="medium" size={12} color="white">
                          Buy {index + 1}:
                        </Text>
                        <View style={{flex: 1, alignItems: 'flex-end'}}>
                          <Text font="medium" size={12} color="white">
                            {formatPrice(level)}
                          </Text>
                          <Text size={10} color={COLORS.textGreen}>
                            -
                            {(
                              ((indicators.currentPrice - level) /
                                indicators.currentPrice) *
                              100
                            ).toFixed(1)}
                            %
                          </Text>
                        </View>
                      </View>
                    ),
                  )}
                </>
              )}

              {/* Levels Tab */}
              {gridTab === 'levels' && (
                <>
                  {tradingSignal.gridLevelsAbove?.map(
                    (level: number, index: number) => (
                      <View
                        key={`levels_above_${index}`}
                        style={styles.tradingLevelItem}>
                        <View style={styles.levelIndicator}>
                          <View
                            style={[
                              styles.levelBar,
                              {backgroundColor: COLORS.warning},
                            ]}
                          />
                        </View>
                        <Text font="medium" size={12} color="white">
                          Sell {index + 1}:
                        </Text>
                        <View style={{flex: 1, alignItems: 'flex-end'}}>
                          <Text font="medium" size={12} color="white">
                            {formatPrice(level)}
                          </Text>
                        </View>
                      </View>
                    ),
                  )}

                  {tradingSignal.gridLevelsBelow?.map(
                    (level: number, index: number) => (
                      <View
                        key={`levels_below_${index}`}
                        style={styles.tradingLevelItem}>
                        <View style={styles.levelIndicator}>
                          <View
                            style={[
                              styles.levelBar,
                              {backgroundColor: COLORS.textGreen},
                            ]}
                          />
                        </View>
                        <Text font="medium" size={12} color="white">
                          Buy {index + 1}:
                        </Text>
                        <View style={{flex: 1, alignItems: 'flex-end'}}>
                          <Text font="medium" size={12} color="white">
                            {formatPrice(level)}
                          </Text>
                        </View>
                      </View>
                    ),
                  )}
                </>
              )}

              {/* TP Tab */}
              {gridTab === 'tp' && (
                <>
                  {tradingSignal.gridTPLevels &&
                    tradingSignal.gridTPLevels.length > 0 && (
                      <>
                        <View style={styles.tradingLevelItem}>
                          <View style={styles.levelIndicator}>
                            <View
                              style={[
                                styles.levelBar,
                                {backgroundColor: COLORS.textGreen},
                              ]}
                            />
                          </View>
                          <Text font="medium" size={12} color="white">
                            Grid TP Levels (TP theo space):
                          </Text>
                        </View>
                        {tradingSignal.gridTPLevels.map((tp: any) => (
                          <View key={tp.id} style={styles.tradingLevelItem}>
                            <View style={styles.levelIndicator}>
                              <View
                                style={[
                                  styles.levelBar,
                                  {backgroundColor: COLORS.textGreen},
                                ]}
                              />
                            </View>
                            <Text font="medium" size={12} color="white">
                              {tp.type === 'BUY_TP' ? 'BUY TP' : 'SELL TP'}{' '}
                              {tp.id.split('_')[2]}:{' '}
                              <Text size={10} color={COLORS.textDescription}>
                                {tp.percent}% space
                              </Text>
                            </Text>
                            <View style={{flex: 1, alignItems: 'flex-end'}}>
                              <Text font="medium" size={12} color="white">
                                {formatPrice(tp.price)}
                              </Text>
                              <Text size={10} color={COLORS.textGreen}>
                                {tp.type === 'BUY_TP' ? '+' : '-'}
                                {tp.percent}%
                              </Text>
                            </View>
                          </View>
                        ))}
                      </>
                    )}
                </>
              )}

              {/* SL Tab */}
              {gridTab === 'sl' && (
                <>
                  {tradingSignal.gridSLLevels &&
                    tradingSignal.gridSLLevels.length > 0 && (
                      <>
                        <View style={styles.tradingLevelItem}>
                          <View style={styles.levelIndicator}>
                            <View
                              style={[
                                styles.levelBar,
                                {backgroundColor: COLORS.warning},
                              ]}
                            />
                          </View>
                          <Text font="medium" size={12} color="white">
                            Grid SL Levels (SL ngoài khoảng):
                          </Text>
                        </View>
                        {tradingSignal.gridSLLevels.map((sl: any) => (
                          <View key={sl.id} style={styles.tradingLevelItem}>
                            <View style={styles.levelIndicator}>
                              <View
                                style={[
                                  styles.levelBar,
                                  {backgroundColor: COLORS.warning},
                                ]}
                              />
                            </View>
                            <Text font="medium" size={12} color="white">
                              {sl.type === 'BUY_SL' ? 'BUY SL' : 'SELL SL'}:{' '}
                              <Text size={10} color={COLORS.textDescription}>
                                {sl.percent}% ngoài khoảng
                              </Text>
                            </Text>
                            <View style={{flex: 1, alignItems: 'flex-end'}}>
                              <Text font="medium" size={12} color="white">
                                {formatPrice(sl.price)}
                              </Text>
                              <Text size={10} color={COLORS.warning}>
                                {sl.type === 'BUY_SL' ? '-' : '+'}
                                {sl.percent}%
                              </Text>
                            </View>
                          </View>
                        ))}
                      </>
                    )}
                </>
              )}

              {/* Create Order Button */}
              <TouchableOpacity
                style={styles.createOrderButton}
                onPress={() => {
                  const orderData = generateOrderData();
                  if (orderData) {
                    const result = createOrder(orderData);
                    console.log('📋 Order Creation Result:', result);
                  }
                }}>
                <Icon name="plus" size={16} color="white" />
                <Text
                  font="medium"
                  size={14}
                  color="white"
                  marginLeft={8 * scaleW}>
                  Tạo lệnh giao dịch
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Show waiting message when signal is not ready */}
          {(tradingSignal.signal === 'WAIT' ||
            (tradingSignal.signal !== 'GRID' &&
              tradingSignal.reasons.some((reason: string) =>
                reason.includes('Chờ pullback'),
              )) ||
            (bot?.settings?.strategyType === 'Trend' &&
              tradingSignal.signal !== 'GRID')) && (
            <View style={styles.waitingContainer}>
              <Icon name="clock" size={20} color={COLORS.textDescription} />
              <Text
                font="medium"
                size={14}
                color={COLORS.textDescription}
                marginLeft={8 * scaleW}>
                {tradingSignal.signal === 'WAIT'
                  ? 'Đang phân tích dữ liệu...'
                  : bot?.settings?.strategyType === 'Trend'
                  ? 'Chiến lược Trend - Chờ tín hiệu rõ ràng'
                  : 'Chờ pullback về gần EMA21 để vào lệnh'}
              </Text>
            </View>
          )}
        </View>
      )}
      {/* EMA Indicators */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Icon name="activity" size={16} color={COLORS.textDescription} />
          <Text font="medium" size={14} color="white" marginLeft={6 * scaleW}>
            EMA (Exponential Moving Average)
          </Text>
        </View>
        <View style={styles.indicatorsGrid}>
          {/* Dynamic EMA display based on bot settings */}
          {bot?.settings?.emaSettings?.map((period: number) => {
            let emaValue = 0;
            let emaLabel = `EMA ${period}`;

            switch (period) {
              case 21:
                emaValue = ema21;
                break;
              case 34:
                emaValue = ema34;
                break;
              case 50:
                emaValue = ema50;
                break;
              case 89:
                emaValue = ema89;
                break;
              case 200:
                emaValue = ema200;
                break;
              default:
                emaValue = 0;
            }

            return (
              <View key={period} style={styles.indicatorItem}>
                <Text size={12} color={COLORS.textDescription}>
                  {emaLabel}
                </Text>
                <Text font="bold" size={14} color="white">
                  {formatPrice(emaValue)}
                </Text>
              </View>
            );
          }) || (
            // Fallback to default EMAs if no settings
            <>
              <View style={styles.indicatorItem}>
                <Text size={12} color={COLORS.textDescription}>
                  EMA 21
                </Text>
                <Text font="bold" size={14} color="white">
                  {formatPrice(ema21)}
                </Text>
              </View>
              <View style={styles.indicatorItem}>
                <Text size={12} color={COLORS.textDescription}>
                  EMA 50
                </Text>
                <Text font="bold" size={14} color="white">
                  {formatPrice(ema50)}
                </Text>
              </View>
              <View style={styles.indicatorItem}>
                <Text size={12} color={COLORS.textDescription}>
                  EMA 89
                </Text>
                <Text font="bold" size={14} color="white">
                  {formatPrice(ema89)}
                </Text>
              </View>
              <View style={styles.indicatorItem}>
                <Text size={12} color={COLORS.textDescription}>
                  EMA 200
                </Text>
                <Text font="bold" size={14} color="white">
                  {formatPrice(ema200)}
                </Text>
              </View>
            </>
          )}
        </View>
      </View>

      {/* RSI & ADX */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Icon name="activity" size={16} color={COLORS.textDescription} />
          <Text font="medium" size={14} color="white" marginLeft={6 * scaleW}>
            Momentum Indicators
          </Text>
        </View>

        <View style={styles.indicatorsGrid}>
          <View style={styles.indicatorItem}>
            <Text size={12} color={COLORS.textDescription}>
              RSI (14)
            </Text>
            <View style={styles.indicatorValueContainer}>
              <Text font="bold" size={14} color={getRSIColor(rsiCondition)}>
                {rsi.toFixed(1)}
              </Text>
              <Text
                size={10}
                color={getRSIColor(rsiCondition)}
                marginLeft={4 * scaleW}>
                ({getRSIText(rsiCondition)})
              </Text>
            </View>
          </View>

          <View style={styles.indicatorItem}>
            <Text size={12} color={COLORS.textDescription}>
              ADX (14)
            </Text>
            <View style={styles.indicatorValueContainer}>
              <Text font="bold" size={14} color={getADXColor(adxStrength)}>
                {adx.toFixed(1)}
              </Text>
              <Text
                size={10}
                color={getADXColor(adxStrength)}
                marginLeft={4 * scaleW}>
                ({getADXText(adxStrength)})
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* DCA Settings */}
      {bot && bot.settings?.dcaEnabled && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="bar-chart-2" size={16} color={COLORS.textDescription} />
            <Text font="medium" size={14} color="white" marginLeft={6 * scaleW}>
              Cài đặt DCA
            </Text>
          </View>

          <View style={styles.dcaContainer}>
            <View style={styles.dcaItem}>
              <Icon name="settings" size={16} color={COLORS.textGreen} />
              <Text
                size={14}
                color="white"
                marginLeft={8 * scaleW}
                marginRight={3 * scaleW}>
                Trạng thái:
              </Text>
              <Text size={14} color={COLORS.textGreen} font="bold">
                Bật
              </Text>
            </View>

            {bot.settings.dcaMode && (
              <View style={styles.dcaItem}>
                <Icon name="target" size={16} color={COLORS.textDescription} />
                <Text size={14} color="white" marginLeft={8 * scaleW}>
                  Chế độ:
                </Text>
                <Text size={14} color={COLORS.textDescription}>
                  {bot.settings.dcaMode === 'price'
                    ? 'Giá cố định'
                    : '% theo TP gần nhất'}
                </Text>
              </View>
            )}

            {bot.settings.dcaMode === 'price' && bot.settings.dcaPrice && (
              <View style={styles.dcaItem}>
                <Icon
                  name="dollar-sign"
                  size={16}
                  color={COLORS.textDescription}
                />
                <Text size={14} color="white" marginLeft={8 * scaleW}>
                  Giá DCA:
                </Text>
                <Text size={14} color={COLORS.textDescription}>
                  {formatPrice(bot.settings.dcaPrice)}
                </Text>
              </View>
            )}

            {bot.settings.dcaMode === 'percentage' &&
              bot.settings.dcaPercentage && (
                <View style={styles.dcaItem}>
                  <Icon
                    name="activity"
                    size={16}
                    color={COLORS.textDescription}
                  />
                  <Text size={14} color="white" marginLeft={8 * scaleW}>
                    Phần trăm:
                  </Text>
                  <Text size={14} color={COLORS.textDescription}>
                    {bot.settings.dcaPercentage}%
                  </Text>
                </View>
              )}

            {bot.settings.dcaLevels && (
              <View style={styles.dcaItem}>
                <Icon name="list" size={16} color={COLORS.textDescription} />
                <Text size={14} color="white" marginLeft={8 * scaleW}>
                  Số cấp độ:
                </Text>
                <Text size={14} color={COLORS.textDescription}>
                  {bot.settings.dcaLevels} levels
                </Text>
              </View>
            )}

            {bot.settings.dcaStepPercent && (
              <View style={styles.dcaItem}>
                <Icon
                  name="arrow-up"
                  size={16}
                  color={COLORS.textDescription}
                />
                <Text size={14} color="white" marginLeft={8 * scaleW}>
                  Bước DCA:
                </Text>
                <Text size={14} color={COLORS.textDescription}>
                  {bot.settings.dcaStepPercent}%
                </Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Enhanced Supply & Demand Analysis */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Icon name="bar-chart-2" size={16} color={COLORS.textDescription} />
          <Text font="medium" size={14} color="white" marginLeft={6 * scaleW}>
            Phân tích vùng cung cầu
          </Text>
        </View>

        {/* Current Price Display */}
        <View style={styles.currentPriceContainer}>
          <Icon name="dollar-sign" size={16} color={COLORS.textDescription} />
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginLeft={8 * scaleW}>
            Giá hiện tại: {formatPrice(indicators.currentPrice || 0)}
          </Text>
        </View>

        {/* Supply Zones */}
        <View style={styles.zonesContainer}>
          <View style={styles.zoneSection}>
            <View style={styles.zoneHeader}>
              <Icon name="arrow-down" size={14} color={COLORS.warning} />
              <Text
                font="bold"
                size={13}
                color={COLORS.warning}
                marginLeft={6 * scaleW}>
                Resistance
              </Text>
            </View>
            {supplyLevels.length > 0 ? (
              supplyLevels.map((level: number, index: number) => (
                <View key={index} style={styles.levelItem}>
                  <View style={styles.levelIndicator}>
                    <View
                      style={[
                        styles.levelBar,
                        {backgroundColor: COLORS.warning},
                      ]}
                    />
                  </View>
                  <Text font="medium" size={12} color="white">
                    {formatPrice(level)}
                  </Text>
                  <Text size={10} color={COLORS.textDescription}>
                    +
                    {(
                      ((level - (indicators.currentPrice || 0)) /
                        (indicators.currentPrice || 1)) *
                      100
                    ).toFixed(1)}
                    %
                  </Text>
                </View>
              ))
            ) : (
              <Text size={11} color={COLORS.textDescription}>
                Không có mức kháng cự nào
              </Text>
            )}
          </View>

          {/* Demand Zones */}
          <View style={styles.zoneSection}>
            <View style={styles.zoneHeader}>
              <Icon name="arrow-up" size={14} color={COLORS.textGreen} />
              <Text
                font="bold"
                size={13}
                color={COLORS.textGreen}
                marginLeft={6 * scaleW}>
                Support
              </Text>
            </View>
            {demandLevels.length > 0 ? (
              demandLevels.map((level: number, index: number) => (
                <View key={index} style={styles.levelItem}>
                  <View style={styles.levelIndicator}>
                    <View
                      style={[
                        styles.levelBar,
                        {backgroundColor: COLORS.textGreen},
                      ]}
                    />
                  </View>
                  <Text font="medium" size={12} color="white">
                    {formatPrice(level)}
                  </Text>
                  <Text size={10} color={COLORS.textDescription}>
                    -
                    {(
                      (((indicators.currentPrice || 0) - level) /
                        (indicators.currentPrice || 1)) *
                      100
                    ).toFixed(1)}
                    %
                  </Text>
                </View>
              ))
            ) : (
              <Text size={11} color={COLORS.textDescription}>
                Không có mức hỗ trợ nào
              </Text>
            )}
          </View>
        </View>
      </View>

      {/* Zone Analysis Summary */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Icon name="target" size={16} color={COLORS.textDescription} />
          <Text font="medium" size={14} color="white" marginLeft={6 * scaleW}>
            Phân tích vùng quan trọng
          </Text>
        </View>

        <View style={styles.analysisContainer}>
          <View style={styles.analysisItem}>
            <Icon name="trending-up" size={16} color={COLORS.textGreen} />
            <Text font="medium" size={12} color="white" marginLeft={8 * scaleW}>
              Hỗ trợ gần nhất
            </Text>
            <Text size={11} color={COLORS.textGreen}>
              {demandLevels.length > 0 ? formatPrice(demandLevels[0]) : 'N/A'}
            </Text>
          </View>

          <View style={styles.analysisItem}>
            <Icon name="trending-down" size={16} color={COLORS.warning} />
            <Text font="medium" size={12} color="white" marginLeft={8 * scaleW}>
              Kháng cự gần nhất
            </Text>
            <Text size={11} color={COLORS.warning}>
              {supplyLevels.length > 0 ? formatPrice(supplyLevels[0]) : 'N/A'}
            </Text>
          </View>

          <View style={styles.analysisItem}>
            <Icon name="activity" size={16} color={COLORS.primaryColor} />
            <Text font="medium" size={12} color="white" marginLeft={8 * scaleW}>
              Khoảng giao dịch
            </Text>
            <Text size={11} color={COLORS.primaryColor}>
              {supplyLevels.length > 0 && demandLevels.length > 0
                ? formatPrice(supplyLevels[0] - demandLevels[0])
                : 'N/A'}
            </Text>
          </View>
        </View>
      </View>

      {/* Trading Signals */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Icon name="zap" size={16} color={COLORS.textDescription} />
          <Text font="medium" size={14} color="white" marginLeft={6 * scaleW}>
            Tín hiệu giao dịch
          </Text>
        </View>

        <View style={styles.signalsContainer}>
          <View style={styles.signalItem}>
            <Icon
              name="alert-circle"
              size={14}
              color={getRSIColor(rsiCondition)}
            />
            <Text
              size={11}
              color={COLORS.textDescription}
              marginLeft={6 * scaleW}>
              RSI Signal:
            </Text>
            <Text
              size={11}
              color={getRSIColor(rsiCondition)}
              marginLeft={4 * scaleW}>
              {rsiCondition === 'overbought'
                ? 'Cảnh báo bán'
                : rsiCondition === 'oversold'
                ? 'Cơ hội mua'
                : 'Chờ đợi'}
            </Text>
          </View>

          <View style={styles.signalItem}>
            <Icon name="trending-up" size={14} color={getTrendColor(trend)} />
            <Text
              size={11}
              color={COLORS.textDescription}
              marginLeft={6 * scaleW}>
              Trend Signal:
            </Text>
            <Text
              size={11}
              color={getTrendColor(trend)}
              marginLeft={4 * scaleW}>
              {trend === 'bullish'
                ? 'Xu hướng tăng'
                : trend === 'bearish'
                ? 'Xu hướng giảm'
                : 'Sideways'}
            </Text>
          </View>

          <View style={styles.signalItem}>
            <Icon name="activity" size={14} color={getADXColor(adxStrength)} />
            <Text
              size={11}
              color={COLORS.textDescription}
              marginLeft={6 * scaleW}>
              ADX Strength:
            </Text>
            <Text
              size={11}
              color={getADXColor(adxStrength)}
              marginLeft={4 * scaleW}>
              {adxStrength === 'strong'
                ? 'Xu hướng mạnh'
                : adxStrength === 'moderate'
                ? 'Xu hướng vừa'
                : 'Xu hướng yếu'}
            </Text>
          </View>
        </View>
      </View>

      {/* Data Source Information */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Icon name="database" size={16} color={COLORS.textDescription} />
          <Text font="medium" size={14} color="white" marginLeft={6 * scaleW}>
            Nguồn dữ liệu
          </Text>
        </View>

        <View style={styles.dataSourceContainer}>
          <View style={styles.dataSourceItem}>
            <Text size={11} color={COLORS.textDescription}>
              Dữ liệu OHLCV:
            </Text>
            <Text size={11} color={COLORS.textGreen}>
              ✓ Đang sử dụng
            </Text>
          </View>

          <View style={styles.dataSourceItem}>
            <Text size={11} color={COLORS.textDescription}>
              Các chỉ báo:
            </Text>
            <Text size={11} color={COLORS.textGreen}>
              EMA, RSI, ADX, Supply/Demand
            </Text>
          </View>

          <View style={styles.dataSourceItem}>
            <Text size={11} color={COLORS.textDescription}>
              Cập nhật:
            </Text>
            <Text size={11} color={COLORS.textGreen}>
              Real-time từ {exchangeKey}
            </Text>
          </View>
        </View>

        {/* OHLCV Data Details */}
        {indicators && (
          <OHLCVDataInfo
            ohlcvCount={indicators.ohlcvCount || 0}
            lastUpdate={indicators.lastUpdate || Date.now()}
            exchangeId={exchangeId}
            symbol={symbol}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 16 * scaleH,
    marginBottom: 16 * scaleH,
  },
  scrollContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16 * scaleH,
    paddingBottom: 12 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputPlaceHolder,
  },
  noDataContainer: {
    alignItems: 'center',
    paddingVertical: 20 * scaleH,
  },
  section: {
    marginBottom: 16 * scaleH,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8 * scaleH,
  },
  trendContainer: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 12 * scaleH,
  },
  trendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  indicatorsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  indicatorItem: {
    width: '48%',
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 10 * scaleH,
    marginBottom: 8 * scaleH,
  },
  indicatorValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4 * scaleH,
  },
  zonesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  zoneSection: {
    flex: 1,
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 12 * scaleH,
    marginHorizontal: 4 * scaleW,
  },
  zoneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6 * scaleH,
  },
  levelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6 * scaleH,
    paddingVertical: 4 * scaleH,
  },
  levelIndicator: {
    width: 4 * scaleW,
    height: 20 * scaleH,
    marginRight: 8 * scaleW,
    borderRadius: 2 * scaleW,
    backgroundColor: COLORS.inputPlaceHolder,
  },
  levelBar: {
    width: '100%',
    height: '100%',
    borderRadius: 2 * scaleW,
  },
  analysisContainer: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 12 * scaleH,
  },
  analysisItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputPlaceHolder,
  },
  signalsContainer: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 12 * scaleH,
  },
  signalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4 * scaleH,
  },
  dataSourceContainer: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 12 * scaleH,
  },
  dataSourceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 3 * scaleH,
  },
  currentPriceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 12 * scaleH,
    marginBottom: 12 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.primaryColor,
  },
  tradingLevelsContainer: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 12 * scaleH,
  },
  // Segmented tabs styles (reuse from other screens)
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 4 * scaleH,
    marginBottom: 8 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.primaryColor,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8 * scaleH,
    borderRadius: 6 * scaleH,
  },
  activeTab: {
    backgroundColor: COLORS.buttonColor,
  },
  tradingLevelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputPlaceHolder,
  },
  signalContainer: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 12 * scaleH,
    marginBottom: 12 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.inputPlaceHolder,
  },
  signalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8 * scaleH,
  },
  reasonsContainer: {
    marginTop: 8 * scaleH,
    paddingTop: 8 * scaleH,
    borderTopWidth: 1,
    borderTopColor: COLORS.inputPlaceHolder,
  },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4 * scaleH,
  },
  validationContainer: {
    marginTop: 8 * scaleH,
    paddingTop: 8 * scaleH,
    borderTopWidth: 1,
    borderTopColor: COLORS.inputPlaceHolder,
  },
  validationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4 * scaleH,
  },
  dcaContainer: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 12 * scaleH,
  },
  dcaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputPlaceHolder,
  },
  createOrderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primaryColor,
    borderRadius: 8 * scaleH,
    paddingVertical: 12 * scaleH,
    paddingHorizontal: 16 * scaleW,
    marginTop: 12 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.primaryColor,
  },
  waitingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    paddingVertical: 16 * scaleH,
    paddingHorizontal: 16 * scaleW,
    marginTop: 12 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.inputPlaceHolder,
  },
});

export default TechnicalIndicatorsDisplay;
