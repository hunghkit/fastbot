// Exchange Data Service Status Component
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import {useExchangeDataService} from '../../hooks/useExchangeData';
import Icon from '../Icon/Icon';

interface ServiceStatusProps {
  showDetails?: boolean;
}

const ExchangeDataServiceStatus: React.FC<ServiceStatusProps> = ({
  showDetails = false,
}) => {
  const {
    serviceStatus,
    startService,
    stopService,
    addSymbol,
    removeSymbol,
    forceUpdateSymbol,
    refreshStatus,
  } = useExchangeDataService();

  const getStatusColor = () => {
    if (!serviceStatus.isRunning) return '#ff6b6b'; // Red - stopped
    if (serviceStatus.activeSymbols.length === 0) return '#ffa726'; // Orange - no symbols
    return '#66bb6a'; // Green - running with symbols
  };

  const getStatusText = () => {
    if (!serviceStatus.isRunning) return 'Stopped';
    if (serviceStatus.activeSymbols.length === 0) return 'Running (No Symbols)';
    return `Running (${serviceStatus.activeSymbols.length} symbols)`;
  };

  const handleAddTestSymbol = () => {
    addSymbol('binance', 'BTCUSDT');
  };

  const handleRemoveTestSymbol = () => {
    removeSymbol('binance', 'BTCUSDT');
  };

  const handleForceUpdate = () => {
    if (serviceStatus.activeSymbols.length > 0) {
      const firstSymbol = serviceStatus.activeSymbols[0];
      const [exchangeId, symbol] = firstSymbol.split('_');
      forceUpdateSymbol(exchangeId, symbol);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.statusIndicator}>
          <View
            style={[styles.statusDot, {backgroundColor: getStatusColor()}]}
          />
          <Text style={styles.statusText}>{getStatusText()}</Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity onPress={refreshStatus} style={styles.actionButton}>
            <Icon name="refresh-cw" size={16} color="#666" />
          </TouchableOpacity>
          {serviceStatus.isRunning ? (
            <TouchableOpacity onPress={stopService} style={styles.actionButton}>
              <Icon name="pause" size={16} color="#666" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={startService}
              style={styles.actionButton}>
              <Icon name="play" size={16} color="#666" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.stats}>
        <View style={styles.statItem}>
          <Icon name="activity" size={14} color="#666" />
          <Text style={styles.statText}>
            {serviceStatus.activeSymbols.length} Active
          </Text>
        </View>
        <View style={styles.statItem}>
          <Icon name="clock" size={14} color="#666" />
          <Text style={styles.statText}>
            {serviceStatus.config.updateInterval / 1000}s Interval
          </Text>
        </View>
      </View>

      {showDetails && (
        <View style={styles.details}>
          <Text style={styles.detailsTitle}>Service Configuration:</Text>
          <View style={styles.configItem}>
            <Text style={styles.configLabel}>Update Interval:</Text>
            <Text style={styles.configValue}>
              {serviceStatus.config.updateInterval / 1000}s
            </Text>
          </View>
          <View style={styles.configItem}>
            <Text style={styles.configLabel}>Max Retries:</Text>
            <Text style={styles.configValue}>
              {serviceStatus.config.maxRetries}
            </Text>
          </View>
          <View style={styles.configItem}>
            <Text style={styles.configLabel}>Retry Delay:</Text>
            <Text style={styles.configValue}>
              {serviceStatus.config.retryDelay / 1000}s
            </Text>
          </View>

          <Text style={styles.detailsTitle}>Active Symbols:</Text>
          <ScrollView style={styles.symbolsList} nestedScrollEnabled>
            {serviceStatus.activeSymbols.map((symbol, index) => (
              <View key={index} style={styles.symbolItem}>
                <Text style={styles.symbolText}>{symbol}</Text>
                <TouchableOpacity
                  onPress={() => {
                    const [exchangeId, symbolName] = symbol.split('_');
                    removeSymbol(exchangeId, symbolName);
                  }}
                  style={styles.removeButton}>
                  <Icon name="x" size={12} color="#ff6b6b" />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>

          <View style={styles.testActions}>
            <TouchableOpacity
              onPress={handleAddTestSymbol}
              style={styles.testButton}>
              <Icon name="plus" size={14} color="#fff" />
              <Text style={styles.testButtonText}>Add BTCUSDT</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleRemoveTestSymbol}
              style={styles.testButton}>
              <Icon name="minus" size={14} color="#fff" />
              <Text style={styles.testButtonText}>Remove BTCUSDT</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleForceUpdate}
              style={styles.testButton}>
              <Icon name="refresh-cw" size={14} color="#fff" />
              <Text style={styles.testButtonText}>Force Update</Text>
            </TouchableOpacity>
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
  configItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  configLabel: {
    fontSize: 10,
    color: '#666',
  },
  configValue: {
    fontSize: 10,
    fontWeight: '600',
    color: '#333',
  },
  symbolsList: {
    maxHeight: 100,
    marginBottom: 8,
  },
  symbolItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#e9ecef',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 2,
  },
  symbolText: {
    fontSize: 10,
    color: '#666',
  },
  removeButton: {
    padding: 2,
  },
  testActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007bff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  testButtonText: {
    fontSize: 10,
    color: '#fff',
    marginLeft: 4,
  },
});

export default ExchangeDataServiceStatus;
