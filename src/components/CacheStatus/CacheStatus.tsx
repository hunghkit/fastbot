// Cache Status Component for displaying cache information
import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {useExchangeCache} from '../hooks/useExchangeCache';
import Icon from '../components/Icon/Icon';

interface CacheStatusProps {
  showDetails?: boolean;
}

const CacheStatus: React.FC<CacheStatusProps> = ({showDetails = false}) => {
  const {cacheStats, refreshCacheStats, clearCache} = useExchangeCache();

  const getCacheStatusColor = () => {
    const totalCached = cacheStats.tickerCacheSize + cacheStats.ohlcvCacheSize;
    if (totalCached === 0) return '#ff6b6b'; // Red - no cache
    if (totalCached < 5) return '#ffa726'; // Orange - low cache
    return '#66bb6a'; // Green - good cache
  };

  const getCacheStatusText = () => {
    const totalCached = cacheStats.tickerCacheSize + cacheStats.ohlcvCacheSize;
    if (totalCached === 0) return 'No Cache';
    if (totalCached < 5) return 'Low Cache';
    return 'Good Cache';
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.statusIndicator}>
          <View
            style={[styles.statusDot, {backgroundColor: getCacheStatusColor()}]}
          />
          <Text style={styles.statusText}>{getCacheStatusText()}</Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            onPress={refreshCacheStats}
            style={styles.actionButton}>
            <Icon name="refresh-cw" size={16} color="#666" />
          </TouchableOpacity>
          <TouchableOpacity onPress={clearCache} style={styles.actionButton}>
            <Icon name="trash-2" size={16} color="#666" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.stats}>
        <View style={styles.statItem}>
          <Icon name="bar-chart-2" size={14} color="#666" />
          <Text style={styles.statText}>
            {cacheStats.tickerCacheSize} Tickers
          </Text>
        </View>
        <View style={styles.statItem}>
          <Icon name="activity" size={14} color="#666" />
          <Text style={styles.statText}>{cacheStats.ohlcvCacheSize} OHLCV</Text>
        </View>
      </View>

      {showDetails && (
        <View style={styles.details}>
          <Text style={styles.detailsTitle}>Cached Symbols:</Text>
          <View style={styles.symbolsList}>
            {cacheStats.tickerKeys.map((key, index) => (
              <Text key={index} style={styles.symbolText}>
                {key.replace('ticker_', '')}
              </Text>
            ))}
            {cacheStats.ohlcvKeys.map((key, index) => (
              <Text key={index} style={styles.symbolText}>
                {key.replace('ohlcv_', '')}
              </Text>
            ))}
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginVertical: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 4,
    marginLeft: 4,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 11,
    color: '#666',
    marginLeft: 4,
  },
  details: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  detailsTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  symbolsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  symbolText: {
    fontSize: 10,
    color: '#666',
    backgroundColor: '#e9ecef',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 4,
    marginBottom: 2,
  },
});

export default CacheStatus;
