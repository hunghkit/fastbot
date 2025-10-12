import React from 'react';
import {View, StyleSheet} from 'react-native';
import Text from '../Text/Text';
import {Icon} from '../Icon';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import {useTechnicalAnalysis} from '../../hooks/useExchangeData';
import OHLCVDataInfo from './OHLCVDataInfo';
import {formatPrice} from '../../utils';

interface TechnicalIndicatorsTabProps {
  exchangeId: string;
  symbol: string;
  bot?: any;
}

const TechnicalIndicatorsTab: React.FC<TechnicalIndicatorsTabProps> = ({
  exchangeId,
  symbol,
  bot,
}) => {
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
    currentPrice,
    ohlcvCount,
    lastUpdate,
  } = useTechnicalAnalysis(exchangeId, symbol);

  if (!hasData) {
    return (
      <View style={styles.loadingContainer}>
        <Icon name="loader" size={24} color={COLORS.textDescription} />
        <Text size={14} color={COLORS.textDescription} marginTop={8 * scaleH}>
          Đang tải chỉ báo kỹ thuật...
        </Text>
      </View>
    );
  }

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'uptrend':
        return COLORS.textGreen;
      case 'downtrend':
        return COLORS.warning;
      default:
        return COLORS.textDescription;
    }
  };

  const getTrendText = (trend: string) => {
    switch (trend) {
      case 'uptrend':
        return 'Xu hướng tăng';
      case 'downtrend':
        return 'Xu hướng giảm';
      default:
        return 'Xu hướng ngang';
    }
  };

  const getRSIColor = (rsi: number) => {
    if (rsi > 70) return COLORS.warning;
    if (rsi < 30) return COLORS.textGreen;
    return COLORS.textDescription;
  };

  const getRSIText = (rsi: number) => {
    if (rsi > 70) return 'Quá mua';
    if (rsi < 30) return 'Quá bán';
    return 'Trung tính';
  };

  const getADXColor = (adx: number) => {
    if (adx > 25) return COLORS.textGreen;
    if (adx > 20) return COLORS.textYellow;
    return COLORS.textDescription;
  };

  const getADXText = (adx: number) => {
    if (adx > 25) return 'Mạnh';
    if (adx > 20) return 'Trung bình';
    return 'Yếu';
  };

  return (
    <View style={styles.container}>
      {/* OHLCV Data Info */}
      <OHLCVDataInfo
        ohlcvCount={ohlcvCount}
        lastUpdate={lastUpdate}
        currentPrice={currentPrice}
      />

      {/* Current Price */}
      <View style={styles.priceSection}>
        <Text font="bold" size={18} color="white">
          ${formatPrice(currentPrice)}
        </Text>
        <Text size={12} color={COLORS.textDescription}>
          Giá hiện tại
        </Text>
      </View>

      {/* EMA Indicators */}
      <View style={styles.indicatorsSection}>
        <Text font="medium" size={14} color="white" marginBottom={8 * scaleH}>
          EMA (21, 50, 89, 200)
        </Text>
        <View style={styles.emaGrid}>
          <View style={styles.emaItem}>
            <Text size={12} color={COLORS.textDescription}>
              EMA 21:
            </Text>
            <Text size={12} color="white">
              ${formatPrice(ema21)}
            </Text>
          </View>
          <View style={styles.emaItem}>
            <Text size={12} color={COLORS.textDescription}>
              EMA 50:
            </Text>
            <Text size={12} color="white">
              ${formatPrice(ema50)}
            </Text>
          </View>
          <View style={styles.emaItem}>
            <Text size={12} color={COLORS.textDescription}>
              EMA 89:
            </Text>
            <Text size={12} color="white">
              ${formatPrice(ema89)}
            </Text>
          </View>
          <View style={styles.emaItem}>
            <Text size={12} color={COLORS.textDescription}>
              EMA 200:
            </Text>
            <Text size={12} color="white">
              ${formatPrice(ema200)}
            </Text>
          </View>
        </View>
      </View>

      {/* Trend Analysis */}
      <View style={styles.indicatorsSection}>
        <Text font="medium" size={14} color="white" marginBottom={8 * scaleH}>
          Phân tích xu hướng
        </Text>
        <View style={styles.trendContainer}>
          <View style={styles.trendItem}>
            <Icon name="trending-up" size={16} color={getTrendColor(trend)} />
            <Text
              size={12}
              color={getTrendColor(trend)}
              marginLeft={6 * scaleW}>
              {getTrendText(trend)}
            </Text>
          </View>
          <Text size={11} color={COLORS.textDescription}>
            Dựa trên EMA 21, 50, 89, 200
          </Text>
        </View>
      </View>

      {/* RSI & ADX */}
      <View style={styles.indicatorsSection}>
        <Text font="medium" size={14} color="white" marginBottom={8 * scaleH}>
          Momentum Indicators
        </Text>
        <View style={styles.momentumGrid}>
          <View style={styles.momentumItem}>
            <Text size={12} color={COLORS.textDescription}>
              RSI:
            </Text>
            <Text size={12} color={getRSIColor(rsi)}>
              {rsi.toFixed(1)}
            </Text>
            <Text size={10} color={getRSIColor(rsi)}>
              {getRSIText(rsi)}
            </Text>
          </View>
          <View style={styles.momentumItem}>
            <Text size={12} color={COLORS.textDescription}>
              ADX:
            </Text>
            <Text size={12} color={getADXColor(adx)}>
              {adx.toFixed(1)}
            </Text>
            <Text size={10} color={getADXColor(adx)}>
              {getADXText(adx)}
            </Text>
          </View>
        </View>
      </View>

      {/* Supply & Demand Levels */}
      <View style={styles.indicatorsSection}>
        <Text font="medium" size={14} color="white" marginBottom={8 * scaleH}>
          Vùng cung/cầu
        </Text>

        {/* Supply Levels */}
        <View style={styles.levelSection}>
          <Text size={12} color={COLORS.warning} marginBottom={4 * scaleH}>
            Kháng cự (Supply):
          </Text>
          {supplyLevels.map((level: number, index: number) => (
            <View key={index} style={styles.levelItem}>
              <View style={styles.levelBar} />
              <Text size={11} color="white">
                Zone {index + 1}: ${formatPrice(level)}
              </Text>
              <Text size={10} color={COLORS.textDescription}>
                +{(((level - currentPrice) / currentPrice) * 100).toFixed(2)}%
              </Text>
            </View>
          ))}
        </View>

        {/* Demand Levels */}
        <View style={styles.levelSection}>
          <Text size={12} color={COLORS.textGreen} marginBottom={4 * scaleH}>
            Hỗ trợ (Demand):
          </Text>
          {demandLevels.map((level: number, index: number) => (
            <View key={index} style={styles.levelItem}>
              <View style={styles.levelBar} />
              <Text size={11} color="white">
                Zone {index + 1}: ${formatPrice(level)}
              </Text>
              <Text size={10} color={COLORS.textDescription}>
                {(((level - currentPrice) / currentPrice) * 100).toFixed(2)}%
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 12 * scaleH,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 20 * scaleH,
  },
  priceSection: {
    alignItems: 'center',
    marginBottom: 16 * scaleH,
    paddingVertical: 12 * scaleH,
    backgroundColor: COLORS.darkerColor,
    borderRadius: 8 * scaleH,
  },
  indicatorsSection: {
    marginBottom: 16 * scaleH,
  },
  emaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  emaItem: {
    width: '48%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4 * scaleH,
  },
  trendContainer: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 6 * scaleH,
    padding: 8 * scaleH,
  },
  trendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4 * scaleH,
  },
  momentumGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  momentumItem: {
    flex: 1,
    backgroundColor: COLORS.darkerColor,
    borderRadius: 6 * scaleH,
    padding: 8 * scaleH,
    marginHorizontal: 4 * scaleH,
    alignItems: 'center',
  },
  levelSection: {
    marginBottom: 12 * scaleH,
  },
  levelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4 * scaleH,
  },
  levelBar: {
    width: 3 * scaleW,
    height: 16 * scaleH,
    backgroundColor: COLORS.buttonColor,
    marginRight: 8 * scaleW,
    borderRadius: 1.5 * scaleW,
  },
});

export default TechnicalIndicatorsTab;
