import React from 'react';
import {View, Dimensions} from 'react-native';
import Svg, {
  Path,
  Line,
  Text as SvgText,
  Rect,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';
import {COLORS} from '../../constants/theme';
import Text from '../Text/Text';

type TradingViewChartProps = {
  symbol: string;
  price: number;
  change24h: number;
  change24hPercentage: number;
  height?: number;
};

const TradingViewChart: React.FC<TradingViewChartProps> = ({
  symbol,
  price,
  change24h,
  change24hPercentage,
  height = 200,
}) => {
  const {width} = Dimensions.get('window');
  const chartWidth = width - 32; // padding
  const chartHeight = height;

  // Generate mock candlestick data
  const generateCandlestickData = () => {
    const data = [];
    const basePrice = price;
    const timePoints = 50;

    for (let i = 0; i < timePoints; i++) {
      const time = i / timePoints;
      const volatility = Math.sin(time * Math.PI * 4) * 0.02;
      const trend = time * 0.01;
      const random = (Math.random() - 0.5) * 0.01;

      const open = basePrice * (1 + volatility + trend + random);
      const close =
        basePrice *
        (1 + volatility + trend + random + (Math.random() - 0.5) * 0.005);
      const high = Math.max(open, close) * (1 + Math.random() * 0.01);
      const low = Math.min(open, close) * (1 - Math.random() * 0.01);

      data.push({
        time: i,
        open,
        high,
        low,
        close,
      });
    }

    return data;
  };

  const candlestickData = generateCandlestickData();

  // Calculate chart bounds
  const prices = candlestickData.flatMap(d => [d.high, d.low]);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceRange = maxPrice - minPrice;
  const padding = priceRange * 0.1;

  // Convert price to y coordinate
  const priceToY = (price: number) => {
    return (
      chartHeight -
      ((price - minPrice + padding) / (priceRange + padding * 2)) * chartHeight
    );
  };

  // Convert time to x coordinate
  const timeToX = (time: number) => {
    return (time / (candlestickData.length - 1)) * chartWidth;
  };

  // Generate price line path
  const generatePriceLine = () => {
    const points = candlestickData
      .map((d, i) => {
        const x = timeToX(i);
        const y = priceToY(d.close);
        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
    return points;
  };

  // Generate candlestick rectangles
  const generateCandlesticks = () => {
    return candlestickData.map((d, i) => {
      const x = timeToX(i);
      const candleWidth = (chartWidth / candlestickData.length) * 0.8;
      const candleX = x - candleWidth / 2;

      const openY = priceToY(d.open);
      const closeY = priceToY(d.close);
      const highY = priceToY(d.high);
      const lowY = priceToY(d.low);

      const isGreen = d.close >= d.open;
      const color = isGreen ? COLORS.textGreen : COLORS.warning;

      return (
        <React.Fragment key={i}>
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
        </React.Fragment>
      );
    });
  };

  // Generate grid lines
  const generateGridLines = () => {
    const gridLines = [];

    // Horizontal grid lines (price levels)
    for (let i = 0; i <= 4; i++) {
      const price = minPrice + (priceRange / 4) * i;
      const y = priceToY(price);
      gridLines.push(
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

    // Vertical grid lines (time levels)
    for (let i = 0; i <= 4; i++) {
      const x = (chartWidth / 4) * i;
      gridLines.push(
        <Line
          key={`v-${i}`}
          x1={x}
          y1={0}
          x2={x}
          y2={chartHeight}
          stroke={COLORS.inputPlaceHolder}
          strokeWidth={0.5}
          opacity={0.3}
        />,
      );
    }

    return gridLines;
  };

  return (
    <View
      style={{
        backgroundColor: COLORS.darkerColor,
        borderRadius: 8,
        padding: 8,
        marginVertical: 8,
      }}>
      {/* Chart Header */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8,
        }}>
        <View>
          <Text style={{color: 'white', fontSize: 10, fontWeight: 'bold'}}>
            {symbol}
          </Text>
          <Text style={{color: COLORS.textDescription, fontSize: 8}}>
            {price.toFixed(2)} USDT
          </Text>
        </View>
        <View style={{alignItems: 'flex-end'}}>
          <Text
            style={{
              color:
                change24hPercentage >= 0 ? COLORS.textGreen : COLORS.warning,
              fontSize: 10,
              fontWeight: 'bold',
            }}>
            {change24hPercentage >= 0 ? '+' : ''}
            {change24hPercentage.toFixed(2)}%
          </Text>
          <Text style={{color: COLORS.textDescription, fontSize: 8}}>
            {change24h >= 0 ? '+' : ''}
            {change24h.toFixed(2)}
          </Text>
        </View>
      </View>

      {/* Chart */}
      <Svg width={chartWidth} height={chartHeight}>
        <Defs>
          <LinearGradient id="priceGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor={COLORS.textGreen} stopOpacity={0.3} />
            <Stop offset="100%" stopColor={COLORS.textGreen} stopOpacity={0} />
          </LinearGradient>
        </Defs>

        {/* Grid lines */}
        {generateGridLines()}

        {/* Price line */}
        <Path
          d={generatePriceLine()}
          stroke={COLORS.textGreen}
          strokeWidth={2}
          fill="none"
        />

        {/* Candlesticks */}
        {generateCandlesticks()}

        {/* Price labels */}
        {[0, 1, 2, 3, 4].map(i => {
          const price = minPrice + (priceRange / 4) * i;
          const y = priceToY(price);
          return (
            <SvgText
              key={`price-${i}`}
              x={chartWidth - 5}
              y={y + 3}
              fontSize="6"
              fill={COLORS.textDescription}
              textAnchor="end">
              {price.toFixed(0)}
            </SvgText>
          );
        })}
      </Svg>
    </View>
  );
};

export default TradingViewChart;
