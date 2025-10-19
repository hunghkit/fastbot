import React, {useState} from 'react';
import {Image, View, Text, StyleSheet} from 'react-native';
import PlaceholderCoin from './PlaceholderCoin';
import simpleCoinLogoService from '../../services/simpleCoinLogoService';
import {iconurl} from '../../utils/url';

interface CurrencyLogoProps {
  symbol: string;
  size?: number;
  showSymbol?: boolean;
  style?: any;
}

const CurrencyLogo: React.FC<CurrencyLogoProps> = ({
  symbol,
  size = 24,
  showSymbol = false,
  style,
}) => {
  const [imageError, setImageError] = useState(false);

  // Extract base currency from symbol (e.g., BTCUSDT -> BTC)
  const baseCurrency = symbol
    .replace(/-USDT|-USDC$/, '')
    .replace(/\/USDT|\/USDC$/, '')
    .replace(/USDT|USDC$/, '');

  const logoUrl = `${iconurl}${baseCurrency}.png`;

  return (
    <View style={[styles.container, style]}>
      {imageError || !logoUrl ? (
        <PlaceholderCoin size={size} symbol={baseCurrency.toUpperCase()} />
      ) : (
        <Image
          source={{uri: logoUrl}}
          style={[
            styles.logo,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
            },
          ]}
          onError={() => {
            setImageError(true);
            console.log(`Failed to load logo for ${baseCurrency}`);
          }}
        />
      )}
      {showSymbol && (
        <Text style={[styles.symbol, {fontSize: size * 0.6}]}>
          {baseCurrency.toUpperCase()}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    backgroundColor: '#f0f0f0',
  },
  symbol: {
    marginTop: 2,
    fontWeight: '600',
    color: '#333',
  },
});

export default CurrencyLogo;
