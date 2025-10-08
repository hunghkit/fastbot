import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import {useSelector} from 'react-redux';
import Text from '../Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import {useMultiExchangeData} from '../../hooks/useMultiExchangeData';
import {
  selectActiveExchanges,
  selectSelectedExchange,
} from '../../store/exchange/selectors';
import Reload from '../svg/Reload';
import CheckCircle from '../svg/CheckCircle';
import AlertCircle from '../svg/AlertCircle';

interface PositionsListProps {
  onPositionPress?: (exchangeKey: string, positionId: string) => void;
  showExchangeName?: boolean;
  compact?: boolean;
}

const PositionsList: React.FC<PositionsListProps> = ({
  onPositionPress,
  showExchangeName = true,
  compact = false,
}) => {
  const [showCurrent, setShowCurrent] = useState(true);
  const {positions, totalPositions, loading, errors, fetchAllData} =
    useMultiExchangeData();

  const activeExchanges = useSelector(selectActiveExchanges);
  const selectedExchange = useSelector(selectSelectedExchange);
  const [refreshing, setRefreshing] = useState(false);

  // Load more states
  const [displayedItems, setDisplayedItems] = useState(10);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    if (activeExchanges.length > 0) {
      fetchAllData();
    }
  }, [activeExchanges.length, fetchAllData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setDisplayedItems(10); // Reset to default
    try {
      await fetchAllData();
    } catch (error) {
      console.error('Failed to refresh positions data:', error);
    } finally {
      setRefreshing(false);
    }
  }, [fetchAllData]);

  const loadMore = useCallback(() => {
    if (loadingMore) return;

    setLoadingMore(true);
    // Simulate loading delay
    setTimeout(() => {
      setDisplayedItems(prev => prev + 10);
      setLoadingMore(false);
    }, 500);
  }, [loadingMore]);

  const formatNumber = (num: number, decimals: number = 2) => {
    return num.toFixed(decimals);
  };

  const formatCurrency = (amount: number, currency: string = 'USDT') => {
    return `${formatNumber(amount)} ${currency}`;
  };

  const getStatusColor = (isLoading: boolean, hasError: boolean) => {
    if (hasError) return COLORS.warning;
    if (isLoading) return COLORS.primaryColor;
    return COLORS.textGreen;
  };

  const getStatusIcon = (isLoading: boolean, hasError: boolean) => {
    if (hasError) return <AlertCircle size={16} color={COLORS.warning} />;
    if (isLoading) return <Reload loading={true} />;
    return <CheckCircle size={16} color={COLORS.textGreen} />;
  };

  const getSideColor = (side: string) => {
    return side === 'long' ? COLORS.textGreen : COLORS.warning;
  };

  const getSideIcon = (side: string) => {
    return side === 'long' ? '📈' : '📉';
  };

  // Flatten positions for display (only default exchange)
  const allPositions = React.useMemo(() => {
    const positionList: Array<{
      exchangeKey: string;
      exchangeName: string;
      position: any;
      apiKey: string;
    }> = [];

    Object.entries(positions).forEach(([apiKey, exchangePositions]) => {
      const exchange = activeExchanges.find(ex => ex.apiKey === apiKey);
      // Only show positions from the selected/default exchange
      if (
        exchange &&
        (!showCurrent || (showCurrent && exchange.id === selectedExchange?.id))
      ) {
        exchangePositions.forEach(position => {
          if (position.size > 0) {
            positionList.push({
              exchangeKey: exchange.exchangeKey.toLowerCase(),
              exchangeName: exchange.exchangeName,
              position,
              apiKey,
            });
          }
        });
      }
    });

    return positionList.sort(
      (a, b) => b.position.unrealizedPnl - a.position.unrealizedPnl,
    );
  }, [positions, activeExchanges, selectedExchange?.id, showCurrent]);

  // Get displayed positions
  const displayedPositions = allPositions.slice(0, displayedItems);
  const hasMore = displayedItems < allPositions.length;

  const renderPositionItem = ({item}: {item: any}) => {
    const {position, exchangeName, apiKey} = item;
    const isLoading = loading.positionsLoading[apiKey] || false;
    const hasError = Boolean(errors.positionsErrors[apiKey]);

    return (
      <TouchableOpacity
        onPress={() => onPositionPress?.(item.exchangeKey, position.id)}
        style={{
          backgroundColor: COLORS.darkerColor,
          borderRadius: 12 * scaleH,
          padding: 16 * scaleH,
          marginBottom: 8 * scaleH,
          borderWidth: 1,
          borderColor: 'transparent',
        }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 8 * scaleH,
          }}>
          <View style={{flex: 1}}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 4 * scaleH,
              }}>
              <Text font="bold" size={16} color="white">
                {position.symbol}
              </Text>
              {showExchangeName && (
                <Text size={12} color={COLORS.textDescription} marginLeft={8}>
                  ({exchangeName})
                </Text>
              )}
            </View>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 4 * scaleH,
              }}>
              <Text size={14} color={getSideColor(position.side)} font="bold">
                {getSideIcon(position.side)} {position.side.toUpperCase()}
              </Text>
              <Text size={12} color={COLORS.textDescription} marginLeft={8}>
                Leverage: {position.leverage}x
              </Text>
            </View>
          </View>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8 * scaleH,
            }}>
            {getStatusIcon(isLoading, hasError)}
            <View
              style={{
                width: 8 * scaleH,
                height: 8 * scaleH,
                borderRadius: 4 * scaleH,
                backgroundColor: getStatusColor(isLoading, hasError),
              }}
            />
          </View>
        </View>

        {!compact && (
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 8 * scaleH,
            }}>
            <View style={{flex: 1}}>
              <Text color={COLORS.textDescription} size={12}>
                Size
              </Text>
              <Text color="white" size={14} font="medium">
                {formatNumber(position.size)}
              </Text>
            </View>

            <View style={{flex: 1}}>
              <Text color={COLORS.textDescription} size={12}>
                Entry Price
              </Text>
              <Text color="white" size={14} font="medium">
                {formatCurrency(position.entryPrice)}
              </Text>
            </View>

            <View style={{flex: 1}}>
              <Text color={COLORS.textDescription} size={12}>
                Mark Price
              </Text>
              <Text color="white" size={14} font="medium">
                {formatCurrency(position.markPrice)}
              </Text>
            </View>
          </View>
        )}

        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
          <View>
            <Text color={COLORS.textDescription} size={12}>
              Unrealized PnL
            </Text>
            <Text
              font="bold"
              size={16}
              color={
                position.unrealizedPnl >= 0 ? COLORS.textGreen : COLORS.warning
              }>
              {formatCurrency(position.unrealizedPnl)} (
              {formatNumber(position.unrealizedPnlPercentage)}%)
            </Text>
          </View>

          <View style={{alignItems: 'flex-end'}}>
            <Text color={COLORS.textDescription} size={12}>
              Margin
            </Text>
            <Text color="white" size={14} font="medium">
              {formatCurrency(position.margin)}
            </Text>
          </View>
        </View>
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
          Tải thêm {Math.min(10, allPositions.length - displayedItems)} mục (
          {allPositions.length - displayedItems} còn lại)
        </Text>
      </TouchableOpacity>
    );
  };

  if (activeExchanges.length === 0) {
    return (
      <View
        style={{
          backgroundColor: COLORS.darkerColor,
          borderRadius: 12 * scaleH,
          padding: 20 * scaleH,
          alignItems: 'center',
        }}>
        <Text color={COLORS.textDescription} size={16} center>
          Chưa có exchange nào được kết nối
        </Text>
      </View>
    );
  }

  return (
    <View style={{flex: 1}}>
      {/* Positions List */}
      <View style={{paddingHorizontal: 16 * scaleH}}>
        <FlatList
          data={displayedPositions}
          renderItem={renderPositionItem}
          keyExtractor={(item, index) =>
            `${item.apiKey}_${item.position.id}_${index}`
          }
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <>
              <View
                style={{
                  backgroundColor: COLORS.darkerColor,
                  marginBottom: 16 * scaleH,
                  borderRadius: 12 * scaleH,
                  padding: 16 * scaleH,
                }}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 12 * scaleH,
                  }}>
                  <Text font="bold" size={18} color="white">
                    Tổng vị thế
                  </Text>
                  <TouchableOpacity onPress={onRefresh}>
                    <Reload loading={refreshing} />
                  </TouchableOpacity>
                </View>

                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginBottom: 8 * scaleH,
                  }}>
                  <Text color={COLORS.textDescription} size={14}>
                    Tổng số vị thế:
                  </Text>
                  <Text color="white" size={14} font="medium">
                    {totalPositions}
                  </Text>
                </View>

                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                  }}>
                  <Text color={COLORS.textDescription} size={14}>
                    Vị thế hiển thị:
                  </Text>
                  <Text color="white" size={14} font="medium">
                    {displayedPositions.length}/{allPositions.length}
                  </Text>
                </View>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                }}>
                <Text font="bold" size={16} color="white" marginBottom={12}>
                  Danh sách vị thế ({displayedPositions.length}/
                  {allPositions.length})
                </Text>
                <TouchableOpacity
                  onPress={() => setShowCurrent(!showCurrent)}
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                  }}>
                  <Text color="white" size={14} font="medium">
                    Sàn mặc định
                  </Text>
                  <View
                    style={{
                      width: 16 * scaleH,
                      height: 16 * scaleH,
                      borderRadius: 3 * scaleH,
                      borderWidth: 1,
                      borderColor: COLORS.inputPlaceHolder,
                      backgroundColor: showCurrent
                        ? COLORS.buttonColor
                        : 'transparent',
                      marginLeft: 8 * scaleH,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    {showCurrent && (
                      <Text color="white" size={10} font="bold">
                        ✓
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              </View>
            </>
          }
          ListFooterComponent={renderLoadMoreButton}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[COLORS.primaryColor]}
              tintColor={COLORS.primaryColor}
            />
          }
        />
      </View>
    </View>
  );
};

export default PositionsList;
