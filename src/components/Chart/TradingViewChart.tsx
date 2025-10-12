import React, {useState, useEffect, useCallback, useRef, useMemo} from 'react';
import {
  View,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  PanGestureHandler,
  State,
} from 'react-native';
import Svg, {
  Path,
  Line,
  Text as SvgText,
  Rect,
  Defs,
  LinearGradient,
  Stop,
  Circle,
  G,
  ClipPath,
} from 'react-native-svg';
import {COLORS} from '../../constants/theme';
import Text from '../Text/Text';
import {Icon} from '../Icon';
import {scaleH, scaleW} from '../../utils/dimensions';

export interface CandlestickData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TradingViewChartProps {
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
  enableZoom?: boolean;
  enablePan?: boolean;
  showCrosshair?: boolean;
}

const TIMEFRAMES = [
  {label: '1m', value: '1m'},
  {label: '5m', value: '5m'},
  {label: '15m', value: '15m'},
  {label: '1h', value: '1h'},
  {label: '4h', value: '4h'},
  {label: '1d', value: '1d'},
];

const INDICATORS = [
  {label: 'EMA', value: 'ema'},
  {label: 'RSI', value: 'rsi'},
  {label: 'MACD', value: 'macd'},
  {label: 'Volume', value: 'volume'},
];

const TradingViewChart: React.FC<TradingViewChartProps> = ({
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
  enableZoom = true,
  enablePan = true,
  showCrosshair = true,
}) => {
  const {width} = Dimensions.get('window');
  const chartWidth = width - 32;
  const chartHeight = height;
  const volumeHeight = showVolume ? 60 : 0;
  const mainChartHeight = chartHeight - volumeHeight;

  const [selectedTimeframe, setSelectedTimeframe] = useState('1h');
  const [activeIndicators, setActiveIndicators] = useState<string[]>(['ema']);
  const [chartType, setChartType] = useState<'candlestick' | 'line'>(
    'candlestick',
  );
  const [crosshairPosition, setCrosshairPosition] = useState<number | null>(
    null,
  );
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panOffset, setPanOffset] = useState(0);
  const [visibleRange, setVisibleRange] = useState({start: 0, end: 100});

  // Generate realistic candlestick data if not provided
  const generateCandlestickData = (): CandlestickData[] => {
    if (data) return data;

    const candlestickData: CandlestickData[] = [];
    const basePrice = price;
    const timePoints = 200; // More data points for better zoom/pan
    let currentPrice = basePrice;

    for (let i = 0; i < timePoints; i++) {
      const time = Date.now() - (timePoints - i) * 60000; // 1 minute intervals
      const volatility = Math.sin((i / timePoints) * Math.PI * 4) * 0.02;
      const trend = (i / timePoints) * 0.01;
      const random = (Math.random() - 0.5) * 0.01;

      const open = currentPrice;
      const change = basePrice * (volatility + trend + random);
      const close = open + change;
      const high = Math.max(open, close) * (1 + Math.random() * 0.005);
      const low = Math.min(open, close) * (1 - Math.random() * 0.005);
      const volume = Math.random() * 1000000 + 500000;

      candlestickData.push({
        time,
        open,
        high,
        low,
        close,
        volume,
      });

      currentPrice = close;
    }

    return candlestickData;
  };

  const candlestickData = generateCandlestickData();

  // Calculate visible data based on zoom and pan
  const visibleData = useMemo(() => {
    const totalPoints = candlestickData.length;
    const visiblePoints = Math.floor(totalPoints / zoomLevel);
    const startIndex = Math.max(0, Math.floor(panOffset * totalPoints));
    const endIndex = Math.min(totalPoints, startIndex + visiblePoints);

    return candlestickData.slice(startIndex, endIndex);
  }, [candlestickData, zoomLevel, panOffset]);

  // Calculate technical indicators
  const calculateEMA = (prices: number[], period: number): number[] => {
    const ema: number[] = [];
    const multiplier = 2 / (period + 1);

    // First EMA is SMA
    let sum = 0;
    for (let i = 0; i < period && i < prices.length; i++) {
      sum += prices[i];
    }
    ema[period - 1] = sum / period;

    // Calculate EMA for remaining values
    for (let i = period; i < prices.length; i++) {
      ema[i] = prices[i] * multiplier + ema[i - 1] * (1 - multiplier);
    }

    return ema;
  };

  const calculateRSI = (prices: number[], period: number = 14): number[] => {
    const rsi: number[] = [];
    const gains: number[] = [];
    const losses: number[] = [];

    // Calculate price changes
    for (let i = 1; i < prices.length; i++) {
      const change = prices[i] - prices[i - 1];
      gains[i] = change > 0 ? change : 0;
      losses[i] = change < 0 ? Math.abs(change) : 0;
    }

    // Calculate initial average gain and loss
    let avgGain = 0;
    let avgLoss = 0;
    for (let i = 1; i <= period; i++) {
      avgGain += gains[i];
      avgLoss += losses[i];
    }
    avgGain /= period;
    avgLoss /= period;

    // Calculate RSI
    for (let i = period; i < prices.length; i++) {
      if (i === period) {
        const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
        rsi[i] = 100 - 100 / (1 + rs);
      } else {
        avgGain = (avgGain * (period - 1) + gains[i]) / period;
        avgLoss = (avgLoss * (period - 1) + losses[i]) / period;
        const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
        rsi[i] = 100 - 100 / (1 + rs);
      }
    }

    return rsi;
  };

  // Calculate indicators for visible data
  const closes = visibleData.map(d => d.close);
  const ema20 = calculateEMA(closes, 20);
  const ema50 = calculateEMA(closes, 50);
  const rsi = calculateRSI(closes, 14);

  // Calculate chart bounds for visible data
  const prices = visibleData.flatMap(d => [d.high, d.low]);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceRange = maxPrice - minPrice;
  const padding = priceRange * 0.05;

  // Convert price to y coordinate
  const priceToY = (price: number) => {
    return (
      mainChartHeight -
      ((price - minPrice + padding) / (priceRange + padding * 2)) *
        mainChartHeight
    );
  };

  // Convert time to x coordinate
  const timeToX = (time: number, index: number) => {
    return (index / (visibleData.length - 1)) * chartWidth;
  };

  // Generate candlestick rectangles
  const generateCandlesticks = () => {
    return visibleData.map((d, i) => {
      const x = timeToX(d.time, i);
      const candleWidth = (chartWidth / visibleData.length) * 0.8;
      const candleX = x - candleWidth / 2;

      const openY = priceToY(d.open);
      const closeY = priceToY(d.close);
      const highY = priceToY(d.high);
      const lowY = priceToY(d.low);

      const isGreen = d.close >= d.open;
      const color = isGreen ? COLORS.textGreen : COLORS.warning;

      return (
        <G key={i}>
          {/* Wick */}
          <Line
            x1={x}
            y1={highY}
            x2={x}
            y2={lowY}
            stroke={color}
            strokeWidth={1}
          />
          {/* Body */}
          <Rect
            x={candleX}
            y={Math.min(openY, closeY)}
            width={candleWidth}
            height={Math.abs(closeY - openY) || 1}
            fill={color}
            opacity={0.8}
          />
        </G>
      );
    });
  };

  // Generate line chart
  const generateLineChart = () => {
    const points = visibleData
      .map((d, i) => {
        const x = timeToX(d.time, i);
        const y = priceToY(d.close);
        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');

    return (
      <Path
        d={points}
        stroke={COLORS.buttonColor}
        strokeWidth={2}
        fill="none"
      />
    );
  };

  // Generate EMA lines
  const generateEMALines = () => {
    if (!activeIndicators.includes('ema')) return null;

    const ema20Points = ema20
      .map((value, i) => {
        if (i < 19) return null; // Skip first 19 points
        const x = timeToX(visibleData[i].time, i);
        const y = priceToY(value);
        return `${i === 19 ? 'M' : 'L'} ${x} ${y}`;
      })
      .filter(Boolean)
      .join(' ');

    const ema50Points = ema50
      .map((value, i) => {
        if (i < 49) return null; // Skip first 49 points
        const x = timeToX(visibleData[i].time, i);
        const y = priceToY(value);
        return `${i === 49 ? 'M' : 'L'} ${x} ${y}`;
      })
      .filter(Boolean)
      .join(' ');

    return (
      <G>
        <Path
          d={ema20Points}
          stroke="#FFD54F"
          strokeWidth={1.5}
          fill="none"
          opacity={0.8}
        />
        <Path
          d={ema50Points}
          stroke="#FF6B6B"
          strokeWidth={1.5}
          fill="none"
          opacity={0.8}
        />
      </G>
    );
  };

  // Generate volume bars
  const generateVolumeBars = () => {
    if (!showVolume) return null;

    const volumes = visibleData.map(d => d.volume);
    const maxVolume = Math.max(...volumes);

    return visibleData.map((d, i) => {
      const x = timeToX(d.time, i);
      const barWidth = (chartWidth / visibleData.length) * 0.8;
      const barX = x - barWidth / 2;
      const barHeight = (d.volume / maxVolume) * volumeHeight;
      const barY = mainChartHeight + volumeHeight - barHeight;

      const isGreen = d.close >= d.open;
      const color = isGreen ? COLORS.textGreen : COLORS.warning;

      return (
        <Rect
          key={`volume-${i}`}
          x={barX}
          y={barY}
          width={barWidth}
          height={barHeight}
          fill={color}
          opacity={0.3}
        />
      );
    });
  };

  // Generate grid lines
  const generateGridLines = () => {
    const lines = [];

    // Horizontal grid lines
    for (let i = 0; i <= 4; i++) {
      const y = (mainChartHeight / 4) * i;
      lines.push(
        <Line
          key={`h-${i}`}
          x1={0}
          y1={y}
          x2={chartWidth}
          y2={y}
          stroke={COLORS.inputPlaceHolder}
          strokeWidth={0.5}
          opacity={0.3}
        />,
      );
    }

    // Vertical grid lines
    for (let i = 0; i <= 4; i++) {
      const x = (chartWidth / 4) * i;
      lines.push(
        <Line
          key={`v-${i}`}
          x1={x}
          y1={0}
          x2={x}
          y2={mainChartHeight}
          stroke={COLORS.inputPlaceHolder}
          strokeWidth={0.5}
          opacity={0.3}
        />,
      );
    }

    return lines;
  };

  // Generate price labels
  const generatePriceLabels = () => {
    return [0, 1, 2, 3, 4].map(i => {
      const price = minPrice + (priceRange / 4) * i;
      const y = priceToY(price);
      return (
        <SvgText
          key={`price-${i}`}
          x={chartWidth - 5}
          y={y + 3}
          fontSize="10"
          fill={COLORS.textDescription}
          textAnchor="end">
          {price.toFixed(2)}
        </SvgText>
      );
    });
  };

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

  // Handle zoom
  const handleZoom = (direction: 'in' | 'out') => {
    if (!enableZoom) return;

    const newZoomLevel =
      direction === 'in'
        ? Math.min(zoomLevel * 1.2, 10)
        : Math.max(zoomLevel / 1.2, 0.5);

    setZoomLevel(newZoomLevel);
  };

  // Handle pan
  const handlePan = (direction: 'left' | 'right') => {
    if (!enablePan) return;

    const panStep = 0.1;
    const newPanOffset =
      direction === 'left'
        ? Math.max(panOffset - panStep, 0)
        : Math.min(panOffset + panStep, 1);

    setPanOffset(newPanOffset);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text font="bold" size={16} color="white">
            {symbol}
          </Text>
          <Text
            font="bold"
            size={14}
            color={change24h >= 0 ? COLORS.textGreen : COLORS.warning}>
            ${price.toFixed(2)} ({change24hPercentage.toFixed(2)}%)
          </Text>
        </View>
        <View style={[styles.chartContainer, {height}]}>
          <ActivityIndicator size="large" color={COLORS.buttonColor} />
          <Text
            color={COLORS.textDescription}
            size={14}
            font="medium"
            marginTop={8 * scaleH}>
            Đang tải dữ liệu chart...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.symbolInfo}>
          <Text font="bold" size={16} color="white">
            {symbol}
          </Text>
          <Text
            font="bold"
            size={14}
            color={change24h >= 0 ? COLORS.textGreen : COLORS.warning}>
            ${price.toFixed(2)} ({change24hPercentage.toFixed(2)}%)
          </Text>
        </View>

        {/* Chart Controls */}
        <View style={styles.controls}>
          {/* Zoom Controls */}
          {enableZoom && (
            <View style={styles.zoomControls}>
              <TouchableOpacity
                onPress={() => handleZoom('out')}
                style={styles.controlButton}>
                <Icon
                  name="zoom-out"
                  size={16}
                  color={COLORS.textDescription}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleZoom('in')}
                style={styles.controlButton}>
                <Icon name="zoom-in" size={16} color={COLORS.textDescription} />
              </TouchableOpacity>
            </View>
          )}

          {/* Pan Controls */}
          {enablePan && (
            <View style={styles.panControls}>
              <TouchableOpacity
                onPress={() => handlePan('left')}
                style={styles.controlButton}>
                <Icon
                  name="chevron-left"
                  size={16}
                  color={COLORS.textDescription}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handlePan('right')}
                style={styles.controlButton}>
                <Icon
                  name="chevron-right"
                  size={16}
                  color={COLORS.textDescription}
                />
              </TouchableOpacity>
            </View>
          )}

          {/* Chart Type Toggle */}
          <TouchableOpacity
            onPress={() =>
              setChartType(chartType === 'candlestick' ? 'line' : 'candlestick')
            }
            style={styles.controlButton}>
            <Icon
              name={chartType === 'candlestick' ? 'bar-chart-3' : 'trending-up'}
              size={16}
              color={COLORS.textDescription}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Timeframe Selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.timeframeContainer}>
        {TIMEFRAMES.map(timeframe => (
          <TouchableOpacity
            key={timeframe.value}
            onPress={() => handleTimeframeChange(timeframe.value)}
            style={[
              styles.timeframeButton,
              selectedTimeframe === timeframe.value &&
                styles.timeframeButtonActive,
            ]}>
            <Text
              font="medium"
              size={12}
              color={
                selectedTimeframe === timeframe.value
                  ? 'white'
                  : COLORS.textDescription
              }>
              {timeframe.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Chart */}
      <View style={styles.chartContainer}>
        <Svg width={chartWidth} height={chartHeight}>
          <Defs>
            <LinearGradient
              id="priceGradient"
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%">
              <Stop
                offset="0%"
                stopColor={COLORS.textGreen}
                stopOpacity={0.1}
              />
              <Stop
                offset="100%"
                stopColor={COLORS.textGreen}
                stopOpacity={0}
              />
            </LinearGradient>
          </Defs>

          {/* Grid lines */}
          {generateGridLines()}

          {/* Chart content */}
          {chartType === 'candlestick'
            ? generateCandlesticks()
            : generateLineChart()}

          {/* EMA lines */}
          {generateEMALines()}

          {/* Volume bars */}
          {generateVolumeBars()}

          {/* Price labels */}
          {generatePriceLabels()}
        </Svg>
      </View>

      {/* Indicators */}
      {showIndicators && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.indicatorsContainer}>
          {INDICATORS.map(indicator => (
            <TouchableOpacity
              key={indicator.value}
              onPress={() => handleIndicatorToggle(indicator.value)}
              style={[
                styles.indicatorButton,
                activeIndicators.includes(indicator.value) &&
                  styles.indicatorButtonActive,
              ]}>
              <Text
                font="medium"
                size={10}
                color={
                  activeIndicators.includes(indicator.value)
                    ? 'white'
                    : COLORS.textDescription
                }>
                {indicator.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Chart Info */}
      <View style={styles.chartInfo}>
        <Text font="medium" size={10} color={COLORS.textDescription}>
          Zoom: {zoomLevel.toFixed(1)}x | Data: {visibleData.length} candles
        </Text>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 12 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputPlaceHolder,
  },
  symbolInfo: {
    flex: 1,
  },
  controls: {
    flexDirection: 'row',
    gap: 8 * scaleW,
  },
  zoomControls: {
    flexDirection: 'row',
    backgroundColor: COLORS.darkColor,
    borderRadius: 6 * scaleH,
    padding: 2 * scaleH,
  },
  panControls: {
    flexDirection: 'row',
    backgroundColor: COLORS.darkColor,
    borderRadius: 6 * scaleH,
    padding: 2 * scaleH,
  },
  controlButton: {
    padding: 8 * scaleH,
    borderRadius: 6 * scaleH,
    backgroundColor: COLORS.darkColor,
  },
  timeframeContainer: {
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 8 * scaleH,
  },
  timeframeButton: {
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 6 * scaleH,
    borderRadius: 6 * scaleH,
    marginRight: 8 * scaleW,
    backgroundColor: COLORS.darkColor,
  },
  timeframeButtonActive: {
    backgroundColor: COLORS.buttonColor,
  },
  chartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16 * scaleH,
  },
  indicatorsContainer: {
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 8 * scaleH,
    borderTopWidth: 1,
    borderTopColor: COLORS.inputPlaceHolder,
  },
  indicatorButton: {
    paddingHorizontal: 10 * scaleW,
    paddingVertical: 4 * scaleH,
    borderRadius: 4 * scaleH,
    marginRight: 6 * scaleW,
    backgroundColor: COLORS.darkColor,
  },
  indicatorButtonActive: {
    backgroundColor: COLORS.buttonColor,
  },
  chartInfo: {
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 8 * scaleH,
    borderTopWidth: 1,
    borderTopColor: COLORS.inputPlaceHolder,
    alignItems: 'center',
  },
});

export default TradingViewChart;
