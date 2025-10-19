import React, {useState, useEffect, useMemo} from 'react';
import {
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  View,
  StyleSheet,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Text from '../../components/Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import {
  formatPrice,
  formatVolume,
  formatPercentage,
  formatSymbol,
} from '../../utils/formatters';
import {useCCXTTickers} from '../../store/ccxt/hooks';
import {Ticker} from '../../store/ccxt/index';
import {Icon} from '../../components/Icon';
import CurrencyLogo from '../../components/CurrencyLogo';

interface TickerListProps {
  onRefresh?: () => void;
  refreshing?: boolean;
}

const TickerList: React.FC<TickerListProps> = ({
  onRefresh,
  refreshing = false,
}) => {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'volume' | 'change' | 'name'>('volume');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Load more states
  const [displayedItems, setDisplayedItems] = useState(50);
  const [loadingMore, setLoadingMore] = useState(false);

  const {tickers, loading, error, loadTickers} = useCCXTTickers();

  useEffect(() => {
    loadTickers('bitget'); // Pass exchange parameter
  }, [loadTickers]);

  // Filter and sort tickers based on search query and sort options
  const filteredTickers = useMemo(() => {
    let filtered = tickers.filter((ticker: Ticker) => {
      const symbol = ticker.symbol.toLowerCase();
      const baseSymbol = symbol.split('/')[0]?.toLowerCase() || '';
      const quoteSymbol = symbol.split('/')[1]?.toLowerCase() || '';
      const query = searchQuery.toLowerCase();

      return (
        symbol !== 'usdcusdt' &&
        (symbol.includes(query) ||
          baseSymbol.includes(query) ||
          quoteSymbol.includes(query))
      );
    });

    // Sort tickers
    filtered.sort((a: Ticker, b: Ticker) => {
      let aValue: number | string;
      let bValue: number | string;

      switch (sortBy) {
        case 'volume':
          aValue = a.quoteVolume || 0;
          bValue = b.quoteVolume || 0;
          break;
        case 'change':
          aValue = a.percentage || 0;
          bValue = b.percentage || 0;
          break;
        case 'name':
          aValue = a.symbol;
          bValue = b.symbol;
          break;
        default:
          aValue = a.quoteVolume || 0;
          bValue = b.quoteVolume || 0;
      }

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortOrder === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      return sortOrder === 'asc'
        ? (aValue as number) - (bValue as number)
        : (bValue as number) - (aValue as number);
    });

    return filtered;
  }, [tickers, searchQuery, sortBy, sortOrder]);

  // Get displayed tickers
  const displayedTickers = filteredTickers.slice(0, displayedItems);
  const hasMore = displayedItems < filteredTickers.length;

  const handleRefresh = () => {
    setDisplayedItems(50); // Reset to default
    loadTickers('bitget'); // Pass exchange parameter
    onRefresh?.();
  };

  const loadMore = () => {
    if (loadingMore) return;

    setLoadingMore(true);
    // Simulate loading delay
    setTimeout(() => {
      setDisplayedItems(prev => prev + 50);
      setLoadingMore(false);
    }, 500);
  };

  const handleTickerPress = (ticker: Ticker) => {
    navigation.navigate('CurrencyDetailScreen', {
      symbol: ticker.symbol,
      ticker,
    });
  };

  const renderTickerItem = ({item}: {item: Ticker}) => {
    const isPositive = (item.percentage || 0) >= 0;
    const percentageColor = isPositive ? COLORS.textGreen : COLORS.warning;

    return (
      <TouchableOpacity
        style={styles.tickerItem}
        onPress={() => handleTickerPress(item)}
        activeOpacity={0.7}>
        <View style={styles.tickerHeader}>
          <View style={styles.symbolContainer}>
            <CurrencyLogo symbol={item.symbol} size={24} />
            <View style={styles.symbolInfo}>
              <Text style={styles.symbol}>{formatSymbol(item.symbol)}</Text>
              <Text style={styles.baseSymbol}>
                {formatVolume(item.quoteVolume || 0)}
              </Text>
            </View>
          </View>
          <View>
            <Text style={styles.price} right>
              ${formatPrice(item.last || 0)}
            </Text>
            <Text style={[styles.percentage, {color: percentageColor}]} right>
              {formatPercentage(item.percentage || 0)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderSortButton = (
    label: string,
    value: 'volume' | 'change' | 'name',
  ) => {
    const isActive = sortBy === value;
    const isAsc = sortOrder === 'asc' && isActive;

    return (
      <TouchableOpacity
        style={[styles.sortButton, isActive && styles.sortButtonActive]}
        onPress={() => {
          if (isActive) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
          } else {
            setSortBy(value);
            setSortOrder('desc');
          }
        }}>
        <Text
          style={[
            styles.sortButtonText,
            isActive && styles.sortButtonTextActive,
          ]}>
          {label}
        </Text>
        {isActive && (
          <Icon
            name={isAsc ? 'chevron-up' : 'chevron-down'}
            size={12}
            color={COLORS.textYellow}
          />
        )}
      </TouchableOpacity>
    );
  };

  const renderLoadMoreButton = () => {
    if (!hasMore) return null;

    return (
      <TouchableOpacity
        onPress={loadMore}
        disabled={loadingMore}
        style={{
          flexDirection: 'row',
          padding: 16 * scaleH,
          marginVertical: 8 * scaleH,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        {loadingMore && <ActivityIndicator size="small" color={COLORS.text} />}
        <Text color={COLORS.text} size={16} font="medium">
          Tải thêm {Math.min(50, filteredTickers.length - displayedItems)} mục (
          {filteredTickers.length - displayedItems} còn lại)
        </Text>
      </TouchableOpacity>
    );
  };

  if (loading && tickers.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.buttonColor} />
        <Text style={styles.loadingText}>Đang tải danh sách ticker...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="alert-circle" size={48} color={COLORS.warning} />
        <Text style={styles.errorText}>Lỗi tải dữ liệu</Text>
        <TouchableOpacity style={styles.retryButton} onPress={handleRefresh}>
          <Text style={styles.retryButtonText}>Thử lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Icon name="search" size={16} color={COLORS.textDescription} />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm theo symbol hoặc tên..."
            placeholderTextColor={COLORS.textDescription}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Icon name="x" size={16} color={COLORS.textDescription} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Sort Buttons */}
      <View style={styles.sortContainer}>
        {renderSortButton('Volume', 'volume')}
        {renderSortButton('Change', 'change')}
        {renderSortButton('Name', 'name')}
      </View>

      {/* Results Count */}
      <View style={styles.resultsContainer}>
        <Text style={styles.resultsText}>
          {displayedTickers.length}/{filteredTickers.length} kết quả
          {searchQuery && ` cho "${searchQuery}"`}
        </Text>
      </View>

      {/* Ticker List */}
      <FlatList
        data={displayedTickers}
        renderItem={renderTickerItem}
        keyExtractor={item => item.symbol}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.buttonColor]}
            tintColor={COLORS.buttonColor}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        ListFooterComponent={renderLoadMoreButton}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="search" size={48} color={COLORS.textDescription} />
            <Text style={styles.emptyText}>Không tìm thấy ticker nào</Text>
            <Text style={styles.emptySubtext}>
              Thử tìm kiếm với từ khóa khác
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40 * scaleH,
  },
  loadingText: {
    marginTop: 16 * scaleH,
    fontSize: 14,
    color: COLORS.textDescription,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40 * scaleH,
  },
  errorText: {
    marginTop: 16 * scaleH,
    fontSize: 16,
    color: COLORS.warning,
    fontWeight: '600',
  },
  retryButton: {
    marginTop: 16 * scaleH,
    paddingHorizontal: 24 * scaleW,
    paddingVertical: 8 * scaleH,
    backgroundColor: COLORS.buttonColor,
    borderRadius: 6 * scaleH,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  searchContainer: {
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 12 * scaleH,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.inputPlaceHolder,
    borderRadius: 8 * scaleH,
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 10 * scaleH,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8 * scaleW,
    fontSize: 14,
    color: 'white',
    fontFamily: 'System',
  },
  sortContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16 * scaleW,
    paddingBottom: 12 * scaleH,
    gap: 8 * scaleW,
  },
  sortButton: {
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 6 * scaleH,
    borderRadius: 6 * scaleH,
    backgroundColor: COLORS.inputPlaceHolder,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4 * scaleW,
  },
  sortButtonActive: {
    backgroundColor: COLORS.buttonColor,
  },
  sortButtonText: {
    fontSize: 12,
    color: COLORS.textDescription,
    fontWeight: '500',
  },
  sortButtonTextActive: {
    color: 'white',
  },
  resultsContainer: {
    paddingHorizontal: 16 * scaleW,
    paddingBottom: 8 * scaleH,
  },
  resultsText: {
    fontSize: 12,
    color: COLORS.textDescription,
  },
  listContainer: {
    paddingHorizontal: 16 * scaleW,
    paddingBottom: 20 * scaleH,
  },
  tickerItem: {
    borderRadius: 8 * scaleH,
    padding: 8 * scaleH,
    borderBottomWidth: 1,
    borderColor: COLORS.inputPlaceHolder,
  },
  tickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8 * scaleH,
  },
  symbolContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  symbolInfo: {
    marginLeft: 8 * scaleW,
  },
  symbol: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  baseSymbol: {
    fontSize: 10,
    color: COLORS.textDescription,
    marginTop: 2 * scaleH,
  },
  percentage: {
    fontSize: 14,
    fontWeight: '600',
  },
  tickerDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceContainer: {
    flex: 1,
  },
  price: {
    fontSize: 14,
    color: 'white',
  },
  change: {
    fontSize: 12,
    marginTop: 2 * scaleH,
  },
  volumeContainer: {
    alignItems: 'flex-end',
  },
  volumeLabel: {
    fontSize: 10,
    color: COLORS.textDescription,
  },
  volume: {
    fontSize: 12,
    color: 'white',
    fontWeight: '500',
    marginTop: 2 * scaleH,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40 * scaleH,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textDescription,
    fontWeight: '600',
    marginTop: 16 * scaleH,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textDescription,
    marginTop: 4 * scaleH,
  },
});

export default TickerList;
