import React, {useState, useEffect, useCallback} from 'react';
import {View, StyleSheet, Alert, TouchableOpacity} from 'react-native';
import TradingViewChart, {CandlestickData} from './TradingViewChart';
import TradingViewWebView from './TradingViewWebView';
import ChartControls from './ChartControls';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import Text from '../Text/Text';
import {Icon} from '../Icon';

export interface ChartContainerProps {
  symbol: string;
  price: number;
  change24h: number;
  change24hPercentage: number;
  height?: number;
  onTimeframeChange?: (timeframe: string) => void;
  onIndicatorToggle?: (indicator: string) => void;
  showIndicators?: boolean;
  showVolume?: boolean;
  data?: CandlestickData[];
  loading?: boolean;
  useTradingViewLibrary?: boolean; // New prop to choose chart type
}

const ChartContainer: React.FC<ChartContainerProps> = ({
  symbol,
  price,
  change24h,
  change24hPercentage,
  height = 300,
  onTimeframeChange,
  onIndicatorToggle,
  showIndicators = true,
  showVolume = true,
  data,
  loading = false,
  useTradingViewLibrary = false, // Default to custom chart
}) => {
  const [chartData, setChartData] = useState<CandlestickData[]>(data || []);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState('1h');
  const [activeIndicators, setActiveIndicators] = useState<string[]>(['ema']);
  const [chartType, setChartType] = useState<'candlestick' | 'line'>(
    'candlestick',
  );

  // Generate realistic chart data based on symbol and timeframe
  const generateChartData = useCallback(
    (timeframe: string): CandlestickData[] => {
      if (data) return data;

      const intervals = {
        '1m': 60000,
        '5m': 300000,
        '15m': 900000,
        '1h': 3600000,
        '4h': 14400000,
        '1d': 86400000,
      };

      const interval =
        intervals[timeframe as keyof typeof intervals] || 3600000;
      const dataPoints =
        timeframe === '1d' ? 30 : timeframe === '4h' ? 50 : 100;

      const chartData: CandlestickData[] = [];
      let currentPrice = price;
      const baseTime = Date.now() - dataPoints * interval;

      for (let i = 0; i < dataPoints; i++) {
        const time = baseTime + i * interval;

        // Generate realistic price movement
        const volatility = Math.sin((i / dataPoints) * Math.PI * 4) * 0.02;
        const trend = (i / dataPoints) * 0.01;
        const random = (Math.random() - 0.5) * 0.01;

        const open = currentPrice;
        const change = price * (volatility + trend + random);
        const close = open + change;
        const high = Math.max(open, close) * (1 + Math.random() * 0.005);
        const low = Math.min(open, close) * (1 - Math.random() * 0.005);
        const volume = Math.random() * 1000000 + 500000;

        chartData.push({
          time,
          open,
          high,
          low,
          close,
          volume,
        });

        currentPrice = close;
      }

      return chartData;
    },
    [data, price],
  );

  // Update chart data when timeframe changes
  useEffect(() => {
    const newData = generateChartData(selectedTimeframe);
    setChartData(newData);
  }, [selectedTimeframe, generateChartData]);

  // Handle timeframe change
  const handleTimeframeChange = (timeframe: string) => {
    setSelectedTimeframe(timeframe);
    onTimeframeChange?.(timeframe);
  };

  // Handle indicator toggle
  const handleIndicatorToggle = (indicator: string) => {
    const newIndicators = activeIndicators.includes(indicator)
      ? activeIndicators.filter(i => i !== indicator)
      : [...activeIndicators, indicator];

    setActiveIndicators(newIndicators);
    onIndicatorToggle?.(indicator);
  };

  // Handle fullscreen toggle
  const handleFullscreenToggle = () => {
    setIsFullscreen(!isFullscreen);
  };

  // Handle chart settings
  const handleChartSettings = () => {
    Alert.alert('Chart Settings', 'Cấu hình chart', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Reset Indicators', onPress: () => setActiveIndicators(['ema'])},
      {
        text: 'Show All Indicators',
        onPress: () => setActiveIndicators(['ema', 'rsi', 'macd', 'volume']),
      },
      {text: 'Hide All Indicators', onPress: () => setActiveIndicators([])},
    ]);
  };

  // Handle indicator management
  const handleResetIndicators = () => {
    setActiveIndicators(['ema']);
  };

  const handleShowAllIndicators = () => {
    setActiveIndicators([
      'ema',
      'rsi',
      'macd',
      'volume',
      'bollinger',
      'stochastic',
    ]);
  };

  const handleHideAllIndicators = () => {
    setActiveIndicators([]);
  };

  const handleChartTypeChange = (type: 'candlestick' | 'line') => {
    setChartType(type);
  };

  return (
    <View
      style={[styles.container, isFullscreen && styles.fullscreenContainer]}>
      {/* Chart Header */}
      <View style={styles.chartHeader}>
        <View style={styles.chartTitle}>
          <Text font="bold" size={16} color="white">
            {symbol} Chart
          </Text>
          <Text font="medium" size={12} color={COLORS.textDescription}>
            {selectedTimeframe} • {chartData.length} candles
          </Text>
        </View>

        <View style={styles.chartActions}>
          <TouchableOpacity
            onPress={handleChartSettings}
            style={styles.actionButton}>
            <Icon name="settings" size={16} color={COLORS.textDescription} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleFullscreenToggle}
            style={styles.actionButton}>
            <Icon
              name={isFullscreen ? 'minimize' : 'maximize'}
              size={16}
              color={COLORS.textDescription}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Chart Controls */}
      {!useTradingViewLibrary && (
        <ChartControls
          selectedTimeframe={selectedTimeframe}
          activeIndicators={activeIndicators}
          chartType={chartType}
          onTimeframeChange={handleTimeframeChange}
          onIndicatorToggle={handleIndicatorToggle}
          onChartTypeChange={handleChartTypeChange}
          onResetIndicators={handleResetIndicators}
          onShowAllIndicators={handleShowAllIndicators}
          onHideAllIndicators={handleHideAllIndicators}
        />
      )}

      {/* Chart Implementation */}
      {useTradingViewLibrary ? (
        <TradingViewWebView
          symbol={symbol}
          height={isFullscreen ? 500 : height}
          timeframe={selectedTimeframe}
          theme="dark"
          onError={error => {
            console.error('TradingView WebView Error:', error);
            Alert.alert(
              'Chart Error',
              'Failed to load TradingView chart. Please check your license.',
            );
          }}
          onLoad={() => {
            console.log('TradingView chart loaded successfully');
          }}
        />
      ) : (
        <TradingViewChart
          symbol={symbol}
          price={price}
          change24h={change24h}
          change24hPercentage={change24hPercentage}
          height={isFullscreen ? 500 : height}
          loading={loading}
          data={chartData}
          showIndicators={showIndicators}
          showVolume={showVolume}
          onTimeframeChange={handleTimeframeChange}
          onIndicatorToggle={handleIndicatorToggle}
        />
      )}

      {/* Chart Info */}
      <View style={styles.chartInfo}>
        <View style={styles.infoItem}>
          <Text font="medium" size={10} color={COLORS.textDescription}>
            Current Price
          </Text>
          <Text font="bold" size={12} color="white">
            ${price.toFixed(2)}
          </Text>
        </View>

        <View style={styles.infoItem}>
          <Text font="medium" size={10} color={COLORS.textDescription}>
            24h Change
          </Text>
          <Text
            font="bold"
            size={12}
            color={change24h >= 0 ? COLORS.textGreen : COLORS.warning}>
            {change24h >= 0 ? '+' : ''}
            {change24hPercentage.toFixed(2)}%
          </Text>
        </View>

        <View style={styles.infoItem}>
          <Text font="medium" size={10} color={COLORS.textDescription}>
            Indicators
          </Text>
          <Text font="bold" size={12} color="white">
            {activeIndicators.length}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    marginHorizontal: 16 * scaleW,
    marginVertical: 8 * scaleH,
    overflow: 'hidden',
  },
  fullscreenContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    margin: 0,
    borderRadius: 0,
    zIndex: 1000,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 12 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputPlaceHolder,
  },
  chartTitle: {
    flex: 1,
  },
  chartActions: {
    flexDirection: 'row',
    gap: 8 * scaleW,
  },
  actionButton: {
    padding: 8 * scaleH,
    borderRadius: 6 * scaleH,
    backgroundColor: COLORS.darkColor,
  },
  chartInfo: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 12 * scaleH,
    borderTopWidth: 1,
    borderTopColor: COLORS.inputPlaceHolder,
  },
  infoItem: {
    alignItems: 'center',
  },
});

export default ChartContainer;
