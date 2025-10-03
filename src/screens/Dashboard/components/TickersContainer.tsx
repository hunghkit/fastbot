import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {RootState} from '../../../store';
import {
  fetchTopTickers,
  fetchAllTickers,
  clearError,
  checkMarketStatus,
} from '../../../store/tickers';
import TickerCard from '../../../components/TickerCard/TickerCard';
import {TickerData} from '../../../services/bitgetService';
import {scaleH, scaleW} from '../../../utils/dimensions';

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

interface TickersContainerProps {
  refresh?: boolean;
}

const TickersContainer: React.FC<TickersContainerProps> = ({refresh}) => {
  const dispatch = useDispatch();
  const {topTickers, loading, error, lastUpdated, marketStatus} = useSelector(
    (state: RootState) => state.tickers,
  );

  const [showAll, setShowAll] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // Check market status first
    dispatch(checkMarketStatus() as any);

    // Fetch initial data
    loadTickers();
  }, []);

  useEffect(() => {
    if (refresh) {
      loadTickers();
    }
  }, [refresh]);

  useEffect(() => {
    if (error) {
      Alert.alert('Lỗi', error, [
        {
          text: 'OK',
          onPress: () => dispatch(clearError()),
        },
      ]);
    }
  }, [error]);

  const loadTickers = async () => {
    try {
      if (showAll) {
        dispatch(fetchAllTickers() as any);
      } else {
        dispatch(fetchTopTickers(20) as any);
      }
    } catch (err) {
      console.error('Error loading tickers:', err);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTickers();
    setRefreshing(false);
  };

  const toggleShowAll = () => {
    setShowAll(!showAll);
    if (!showAll) {
      dispatch(fetchAllTickers() as any);
    } else {
      dispatch(fetchTopTickers(20) as any);
    }
  };

  const renderTickerItem = ({item}: {item: TickerData}) => (
    <TickerCard
      ticker={item}
      onPress={() => {
        // Handle ticker press - could navigate to detail screen
        console.log('Ticker pressed:', item.symbol);
      }}
    />
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>Bitget Markets</Text>
        <View
          style={[
            styles.statusDot,
            {backgroundColor: marketStatus ? THEME.success : THEME.error},
          ]}
        />
      </View>

      <View style={styles.controlsRow}>
        <TouchableOpacity
          style={styles.toggleButton}
          onPress={toggleShowAll}
          disabled={loading}>
          <Text style={styles.toggleButtonText}>
            {showAll ? 'Top 20' : 'Tất cả'}
          </Text>
        </TouchableOpacity>

        {lastUpdated && (
          <Text style={styles.lastUpdated}>
            Cập nhật: {new Date(lastUpdated).toLocaleTimeString('vi-VN')}
          </Text>
        )}
      </View>
    </View>
  );

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>
        {loading ? 'Đang tải dữ liệu...' : 'Không có dữ liệu'}
      </Text>
    </View>
  );

  const renderFooter = () => {
    if (!loading) return null;

    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="small" color={THEME.primary} />
        <Text style={styles.loadingText}>Đang tải...</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {renderHeader()}

      <FlatList
        data={topTickers}
        renderItem={renderTickerItem}
        keyExtractor={(item, index) => `${item.symbol}-${index}`}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[THEME.primary]}
            tintColor={THEME.primary}
          />
        }
        ListEmptyComponent={renderEmptyComponent}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.listContent}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={10}
        removeClippedSubviews={true}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: 12 * scaleW,
    marginTop: 16 * scaleH,
    backgroundColor: THEME.background,
    paddingHorizontal: 16 * scaleW,
    paddingTop: 16 * scaleH,
  },
  header: {
    marginBottom: 16 * scaleH,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12 * scaleH,
  },
  title: {
    fontSize: 20 * scaleW,
    fontWeight: 'bold',
    color: THEME.text,
    marginRight: 8 * scaleW,
  },
  statusDot: {
    width: 8 * scaleW,
    height: 8 * scaleW,
    borderRadius: 4 * scaleW,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleButton: {
    backgroundColor: THEME.primary,
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 8 * scaleH,
    borderRadius: 8 * scaleW,
  },
  toggleButtonText: {
    color: THEME.text,
    fontSize: 14 * scaleW,
    fontWeight: '600',
  },
  lastUpdated: {
    fontSize: 12 * scaleW,
    color: THEME.textSecondary,
  },
  listContent: {
    paddingBottom: 20 * scaleH,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40 * scaleH,
  },
  emptyText: {
    fontSize: 16 * scaleW,
    color: THEME.textSecondary,
    textAlign: 'center',
  },
  loadingFooter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16 * scaleH,
  },
  loadingText: {
    marginLeft: 8 * scaleW,
    fontSize: 14 * scaleW,
    color: THEME.textSecondary,
  },
});

export default TickersContainer;
