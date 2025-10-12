import React from 'react';
import {View, StyleSheet, ScrollView} from 'react-native';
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
    ema89,
    ema200,
    rsi,
    adx,
    supplyLevels,
    demandLevels,
  } = useTechnicalAnalysis(exchangeId, symbol);

  // Debug: Log the data to see what we're getting
  console.log('TechnicalIndicatorsDisplay Debug:', {
    exchangeId,
    symbol,
    hasData,
    indicators,
    ema21,
    ema50,
    ema89,
    ema200,
    rsi,
    adx,
    supplyLevels,
    demandLevels,
  });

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
    // Calculate entry price (current price for now)
    const entryPrice = currentPrice;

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

    // EMA Analysis
    if (ema21 > ema50 && ema50 > ema89 && ema89 > ema200) {
      bullishSignals++;
      reasons.push('EMA 21 > EMA 50 > EMA 89 > EMA 200 (Xu hướng tăng)');
    } else if (ema21 < ema50 && ema50 < ema89 && ema89 < ema200) {
      bearishSignals++;
      reasons.push('EMA 21 < EMA 50 < EMA 89 < EMA 200 (Xu hướng giảm)');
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

    // Generate takeProfitLevels based on takeProfitCount
    const takeProfitCount = bot.settings.takeProfitCount || 2;
    const generatedTPLevels = generateTakeProfitLevels(
      takeProfitCount,
      riskPercent,
    );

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
      direction: direction === 'SELL' ? 'SHORT' : 'LONG',
    };
  };

  const finalBotLevels = updateBotLevelsForSignal();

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
            Dựa trên EMA 21, 50, 89, 200
          </Text>
        </View>
      </View>

      {/* EMA Indicators */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Icon name="activity" size={16} color={COLORS.textDescription} />
          <Text font="medium" size={14} color="white" marginLeft={6 * scaleW}>
            EMA (Exponential Moving Average)
          </Text>
        </View>

        <View style={styles.indicatorsGrid}>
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

          {/* Entry, Stop Loss, Take Profit */}
          <View style={styles.tradingLevelsContainer}>
            {/* Entry Price */}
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
                Entry:
              </Text>
              <View style={{flex: 1, alignItems: 'flex-end'}}>
                <Text font="medium" size={12} color="white">
                  {formatPrice(finalBotLevels.entryPrice || 0)}
                </Text>
              </View>
            </View>

            {/* Stop Loss */}
            <View style={styles.tradingLevelItem}>
              <View style={styles.levelIndicator}>
                <View
                  style={[styles.levelBar, {backgroundColor: COLORS.warning}]}
                />
              </View>
              <Text font="medium" size={12} color="white">
                SL:
              </Text>
              <View style={{flex: 1, alignItems: 'flex-end'}}>
                <Text font="medium" size={12} color="white">
                  {formatPrice(finalBotLevels.stopLoss || 0)}
                </Text>
                <Text size={10} color={COLORS.warning}>
                  {finalBotLevels.entryPrice && finalBotLevels.stopLoss
                    ? `${(
                        ((finalBotLevels.stopLoss - finalBotLevels.entryPrice) /
                          finalBotLevels.entryPrice) *
                        100
                      ).toFixed(2)}%`
                    : 'N/A'}
                </Text>
              </View>
            </View>

            {/* Take Profit Levels */}
            {finalBotLevels.takeProfitLevels
              .slice(0, 2)
              .map((tp: any, index: number) => {
                // Use the ratio from bot settings instead of calculating from price
                const rrRatio = tp.ratio || '0.0';

                return (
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
                      TP{tp.id}:{' '}
                      <Text size={10} color={COLORS.textDescription}>
                        {rrRatio}R
                      </Text>
                    </Text>
                    <View style={{flex: 1, alignItems: 'flex-end'}}>
                      <Text font="medium" size={12} color="white">
                        {formatPrice(tp.price)}
                      </Text>
                      <Text size={10} color={COLORS.textGreen}>
                        {finalBotLevels.entryPrice && tp.price
                          ? `${(
                              ((tp.price - finalBotLevels.entryPrice) /
                                finalBotLevels.entryPrice) *
                              100
                            ).toFixed(2)}%`
                          : 'N/A'}
                      </Text>
                    </View>
                  </View>
                );
              })}
          </View>
        </View>
      )}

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
});

export default TechnicalIndicatorsDisplay;
