import React from 'react';
import {View, StyleSheet} from 'react-native';
import {Svg, Circle, Text as SvgText} from 'react-native-svg';

interface PlaceholderCoinProps {
  size?: number;
  symbol?: string;
}

const PlaceholderCoin: React.FC<PlaceholderCoinProps> = ({
  size = 24,
  symbol = '?',
}) => {
  return (
    <View style={[styles.container, {width: size, height: size}]}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Circle
          cx="12"
          cy="12"
          r="10"
          fill="#e0e0e0"
          stroke="#ccc"
          strokeWidth="1"
        />
        <SvgText
          x="12"
          y="16"
          textAnchor="middle"
          fontSize="10"
          fill="#666"
          fontWeight="bold">
          {symbol.substring(0, 2)}
        </SvgText>
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default PlaceholderCoin;
