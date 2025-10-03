import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {TickerData} from '../../services/bitgetService';
import {scaleH, scaleW} from '../../utils/dimensions';
import CurrencyLogo from '../CurrencyLogo';

const THEME = {
  background: '#1A1A1A',
  cardBackground: '#2A2A2A',
  primary: '#00C2A8',
  accent: '#FFD54F',
  text: '#FFFFFF',
  textSecondary: '#B0B0B0',
  border: '#3A3A3A',
  success: '#4CAF50',
  error: '#F44336',
};

interface TickerCardProps {
  ticker: TickerData;
  onPress?: () => void;
}

export const TickerCard: React.FC<TickerCardProps> = ({ticker, onPress}) => {
  const formatPrice = (price: number) => {
    if (price >= 1) {
      return price.toFixed(2);
    } else if (price >= 0.01) {
      return price.toFixed(4);
    } else {
      return price.toFixed(6);
    }
  };

  const formatVolume = (volume: number) => {
    if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(1)}M`;
    } else if (volume >= 1000) {
      return `${(volume / 1000).toFixed(1)}K`;
    }
    return volume.toFixed(0);
  };

  const formatPercentage = (percentage: number) => {
    return `${percentage >= 0 ? '+' : ''}${percentage.toFixed(2)}%`;
  };

  const isPositive = ticker.percentage >= 0;
  const percentageColor = isPositive ? THEME.success : THEME.error;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}>
      <View style={styles.header}>
        <View style={styles.symbolContainer}>
          <CurrencyLogo symbol={ticker.symbol} size={24} />
          <Text style={styles.symbol}>
            {ticker.symbol.replace('/USDT', '')}
          </Text>
        </View>
        <Text style={[styles.percentage, {color: percentageColor}]}>
          {formatPercentage(ticker.percentage)}
        </Text>
      </View>

      <View style={styles.priceRow}>
        <Text style={styles.price}>${formatPrice(ticker.last)}</Text>
        <Text style={[styles.change, {color: percentageColor}]}>
          {isPositive ? '+' : ''}${formatPrice(Math.abs(ticker.change))}
        </Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>24h High</Text>
          <Text style={styles.statValue}>${formatPrice(ticker.high)}</Text>
        </View>
        <View style={[styles.statItem, {alignItems: 'flex-end'}]}>
          <Text style={styles.statLabel}>24h Low</Text>
          <Text style={styles.statValue}>${formatPrice(ticker.low)}</Text>
        </View>
      </View>

      <View style={styles.volumeRow}>
        <Text style={styles.volumeLabel}>Volume</Text>
        <Text style={styles.volumeValue}>
          {formatVolume(ticker.quoteVolume)} USDT
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: THEME.cardBackground,
    borderRadius: 12 * scaleW,
    padding: 16 * scaleW,
    marginBottom: 12 * scaleH,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8 * scaleH,
  },
  symbolContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  symbol: {
    fontSize: 16 * scaleW,
    fontWeight: 'bold',
    color: THEME.text,
    marginLeft: 8 * scaleW,
  },
  percentage: {
    fontSize: 14 * scaleW,
    fontWeight: '600',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12 * scaleH,
  },
  price: {
    fontSize: 18 * scaleW,
    fontWeight: 'bold',
    color: THEME.primary,
  },
  change: {
    fontSize: 14 * scaleW,
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8 * scaleH,
  },
  statItem: {
    flex: 1,
  },
  statLabel: {
    fontSize: 12 * scaleW,
    color: THEME.textSecondary,
    marginBottom: 2 * scaleH,
  },
  statValue: {
    fontSize: 13 * scaleW,
    color: THEME.text,
    fontWeight: '500',
  },
  volumeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  volumeLabel: {
    fontSize: 12 * scaleW,
    color: THEME.textSecondary,
  },
  volumeValue: {
    fontSize: 12 * scaleW,
    color: THEME.accent,
    fontWeight: '500',
  },
});

export default TickerCard;
