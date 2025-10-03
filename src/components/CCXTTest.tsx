import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';

import ccxt, {Balance} from 'ccxt';

export const useCCXT = () => {
  const [status, setStatus] = useState('Testing CCXT...');
  const [balance, setBalance] = useState<Balance | undefined>();
  const [tickers, setTickers] = useState<any[]>([]);

  useEffect(() => {
    loadCCXT();
  }, []);

  const loadCCXT = async () => {
    try {
      setStatus('✅ CCXT imported successfully');
      const exchangeName = 'bitget';

      // Test creating exchange instance
      const exchange = new ccxt[exchangeName]({
        password: '123456789',
        apiKey: 'bg_6edd4e171feec888b6521324f053d63b',
        secret:
          '3f49a8331b6ed50fbaf7561286e543cc31b197f4b15e2629e4d25670da5c064d',
        options: {
          market: 'swap',
          defaultType: 'swap',
        },
      });
      setStatus(`✅ Created ${exchangeName} exchange instance`);

      const balance = await exchange.fetchBalance();

      console.log('balance:', JSON.stringify(balance, null, 2));

      setBalance(balance as Balance);

      // Test loading markets
      const rs = await exchange.loadMarkets();
      setStatus(`✅ Loaded ${exchangeName} markets`);

      const tickerData = await exchange.fetchTickers();

      // Test fetching tickers
      const usdtTickers = Object.entries(tickerData)
        .filter(([symbol]) => symbol.includes('/USDT'))
        .map(([symbol, ticker]) => ({
          ...ticker,
          symbol: ticker.info?.symbol,
          last: ticker.last,
          percentage: ticker.percentage,
          volume: ticker.quoteVolume,
        }))
        .sort((a, b) => b.volume - a.volume)
        .slice(0, 10);

      setTickers(usdtTickers);
      setStatus(
        `✅ Fetched ${usdtTickers.length} tickers from ${exchangeName}`,
      );
    } catch (error) {
      setStatus(`❌ Error: ${error.message}`);
      console.error('CCXT Test Error:', error);
    }
  };

  return {
    status,
    balance,
    tickers,
    setStatus,
    setBalance,
    setTickers,
  };
};

const CCXTTest = () => {
  const [status, setStatus] = useState('Testing CCXT...');
  const [balance, setBalance] = useState<Balance | undefined>();
  const [tickers, setTickers] = useState<any[]>([]);

  useEffect(() => {
    testCCXT();
  }, []);

  const testCCXT = async () => {
    try {
      setStatus('✅ CCXT imported successfully');
      const exchangeName = 'bitget';

      // Test creating exchange instance
      const exchange = new ccxt[exchangeName]({
        password: '123456789',
        apiKey: 'bg_6edd4e171feec888b6521324f053d63b',
        secret:
          '3f49a8331b6ed50fbaf7561286e543cc31b197f4b15e2629e4d25670da5c064d',
        options: {
          market: 'swap',
          defaultType: 'swap',
        },
      });
      setStatus(`✅ Created ${exchangeName} exchange instance`);

      const balance = await exchange.fetchBalance();

      console.log('balance:', JSON.stringify(balance, null, 2));

      setBalance(balance as Balance);

      // Test loading markets
      const rs = await exchange.loadMarkets();
      setStatus(`✅ Loaded ${exchangeName} markets`);

      const tickerData = await exchange.fetchTickers();

      // Test fetching tickers
      const usdtTickers = Object.entries(tickerData)
        .filter(([symbol]) => symbol.includes('/USDT'))
        .map(([symbol, ticker]) => ({
          ...ticker,
          symbol: ticker.info?.symbol,
          last: ticker.last,
          percentage: ticker.percentage,
          volume: ticker.quoteVolume,
        }))
        .sort((a, b) => b.volume - a.volume)
        .slice(0, 10);

      setTickers(usdtTickers);
      setStatus(
        `✅ Fetched ${usdtTickers.length} tickers from ${exchangeName}`,
      );
    } catch (error) {
      setStatus(`❌ Error: ${error.message}`);
      console.error('CCXT Test Error:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.container}>
        <View style={styles.statusContainer}>
          <Text style={styles.statusText}>
            {status}
            {balance &&
              `: ${balance?.USDT?.free?.toFixed(
                2,
              )}/${balance?.USDT?.total?.toFixed(2)}`}
          </Text>
        </View>
        <TouchableOpacity style={styles.testButton} onPress={testCCXT}>
          <Text style={styles.testButtonText}>Test Again</Text>
        </TouchableOpacity>
        {tickers.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sample Tickers from Binance</Text>
            {tickers.map((ticker, index) => (
              <View key={index} style={styles.tickerItem}>
                <View style={styles.tickerHeader}>
                  <Text style={styles.symbol}>{ticker.symbol}</Text>
                  <Text style={styles.price}>
                    ${ticker.last?.toFixed(2) || 'N/A'}
                  </Text>
                </View>
                <View style={styles.tickerDetails}>
                  <Text style={styles.percentage}>
                    {ticker.percentage >= 0 ? '+' : ''}
                    {ticker.percentage?.toFixed(2) || 'N/A'}%
                  </Text>
                  <Text style={styles.volume}>
                    Vol: {ticker.volume?.toFixed(0) || 'N/A'}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 20,
  },
  statusContainer: {
    backgroundColor: '#2A2A2A',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  statusText: {
    fontSize: 16,
    color: '#00C2A8',
    textAlign: 'center',
    fontWeight: '600',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#00C2A8',
    marginBottom: 15,
  },
  exchangeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  exchangeItem: {
    backgroundColor: '#2A2A2A',
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
    width: '48%',
    alignItems: 'center',
  },
  exchangeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  tickerItem: {
    backgroundColor: '#2A2A2A',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  tickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  symbol: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  price: {
    color: '#00C2A8',
    fontWeight: 'bold',
    fontSize: 16,
  },
  tickerDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  percentage: {
    color: '#4CAF50',
    fontWeight: '600',
    fontSize: 14,
  },
  volume: {
    color: '#B0B0B0',
    fontSize: 12,
  },
  testButton: {
    backgroundColor: '#00C2A8',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  testButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default CCXTTest;
