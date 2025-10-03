import React from 'react';
import {View, Text, StyleSheet, ScrollView} from 'react-native';
import CurrencyLogo from './CurrencyLogo';

const CurrencyLogoDemo = () => {
  const testSymbols = [
    'BTCUSDT',
    'ETHUSDT',
    'BNBUSDT',
    'ADAUSDT',
    'SOLUSDT',
    'DOTUSDT',
    'MATICUSDT',
    'AVAXUSDT',
    'LINKUSDT',
    'UNIUSDT',
    'ATOMUSDT',
    'NEARUSDT',
    'FTMUSDT',
    'ALGOUSDT',
    'VETUSDT',
    'ICPUSDT',
    'FILUSDT',
    'TRXUSDT',
    'XRPUSDT',
    'LTCUSDT',
    'DOGEUSDT',
    'SHIBUSDT',
  ];

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Currency Logo Demo</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Small Logos (24px)</Text>
        <View style={styles.logoGrid}>
          {testSymbols.slice(0, 8).map(symbol => (
            <View key={symbol} style={styles.logoItem}>
              <CurrencyLogo symbol={symbol} size={24} />
              <Text style={styles.symbolText}>
                {symbol.replace('USDT', '')}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Medium Logos (40px)</Text>
        <View style={styles.logoGrid}>
          {testSymbols.slice(8, 16).map(symbol => (
            <View key={symbol} style={styles.logoItem}>
              <CurrencyLogo symbol={symbol} size={40} />
              <Text style={styles.symbolText}>
                {symbol.replace('USDT', '')}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Large Logos (60px) with Symbol</Text>
        <View style={styles.logoGrid}>
          {testSymbols.slice(16, 22).map(symbol => (
            <View key={symbol} style={styles.logoItem}>
              <CurrencyLogo symbol={symbol} size={60} showSymbol={true} />
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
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
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#00C2A8',
    marginBottom: 15,
  },
  logoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
  },
  logoItem: {
    alignItems: 'center',
    marginBottom: 15,
    width: '20%',
  },
  symbolText: {
    fontSize: 12,
    color: '#B0B0B0',
    marginTop: 5,
    textAlign: 'center',
  },
});

export default CurrencyLogoDemo;
