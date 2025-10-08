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

interface OrdersListProps {
  onOrderPress?: (exchangeKey: string, orderId: string) => void;
  showExchangeName?: boolean;
  compact?: boolean;
}

const OrdersList: React.FC<OrdersListProps> = ({
  onOrderPress,
  showExchangeName = true,
  compact = false,
}) => {
  const [showCurrent, setShowCurrent] = useState(true);
  const {orders, totalOrders, loading, errors, fetchAllData} =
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
      console.error('Failed to refresh orders data:', error);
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

  const getOrderStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return COLORS.primaryColor;
      case 'closed':
        return COLORS.textGreen;
      case 'canceled':
        return COLORS.warning;
      case 'expired':
        return COLORS.textDescription;
      case 'rejected':
        return COLORS.warning;
      default:
        return COLORS.textDescription;
    }
  };

  const getSideColor = (side: string) => {
    return side === 'buy' || side === 'long'
      ? COLORS.textGreen
      : COLORS.warning;
  };

  const getSideIcon = (side: string) => {
    return side === 'buy' || side === 'long' ? '📈' : '📉';
  };

  // Flatten orders for display (only default exchange)
  const allOrders = React.useMemo(() => {
    const orderList: Array<{
      exchangeKey: string;
      exchangeName: string;
      order: any;
      apiKey: string;
    }> = [];

    Object.entries(orders).forEach(([apiKey, exchangeOrders]) => {
      const exchange = activeExchanges.find(ex => ex.apiKey === apiKey);
      // Only show orders from the selected/default exchange
      if (
        exchange &&
        (!showCurrent || (showCurrent && exchange.id === selectedExchange?.id))
      ) {
        exchangeOrders.forEach(order => {
          orderList.push({
            exchangeKey: exchange.exchangeKey.toLowerCase(),
            exchangeName: exchange.exchangeName,
            order,
            apiKey,
          });
        });
      }
    });

    return orderList.sort((a, b) => b.order.timestamp - a.order.timestamp);
  }, [orders, activeExchanges, selectedExchange?.id, showCurrent]);

  // Get displayed orders
  const displayedOrders = allOrders.slice(0, displayedItems);
  const hasMore = displayedItems < allOrders.length;

  const renderOrderItem = ({item}: {item: any}) => {
    const {order, exchangeName, apiKey} = item;
    const isLoading = loading.ordersLoading[apiKey] || false;
    const hasError = Boolean(errors.ordersErrors[apiKey]);

    return (
      <TouchableOpacity
        onPress={() => onOrderPress?.(item.exchangeKey, order.id)}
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
                {order.symbol}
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
              <Text size={14} color={getSideColor(order.side)} font="bold">
                {getSideIcon(order.side)} {order.side.toUpperCase()}
              </Text>
              <Text size={12} color={COLORS.textDescription} marginLeft={8}>
                {order.type.toUpperCase()}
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
                Amount
              </Text>
              <Text color="white" size={14} font="medium">
                {formatNumber(order.amount)}
              </Text>
            </View>

            <View style={{flex: 1}}>
              <Text color={COLORS.textDescription} size={12}>
                Price
              </Text>
              <Text color="white" size={14} font="medium">
                {order.price ? formatCurrency(order.price) : 'Market'}
              </Text>
            </View>

            <View style={{flex: 1}}>
              <Text color={COLORS.textDescription} size={12}>
                Filled
              </Text>
              <Text color="white" size={14} font="medium">
                {formatNumber(order.filled)}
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
              Status
            </Text>
            <Text
              font="bold"
              size={14}
              color={getOrderStatusColor(order.status)}>
              {order.status.toUpperCase()}
            </Text>
          </View>

          <View style={{alignItems: 'flex-end'}}>
            <Text color={COLORS.textDescription} size={12}>
              Cost
            </Text>
            <Text color="white" size={14} font="medium">
              {formatCurrency(order.cost)}
            </Text>
          </View>
        </View>

        {order.triggerPrice && (
          <View style={{marginTop: 8 * scaleH}}>
            <Text color={COLORS.textDescription} size={12}>
              Trigger Price: {formatCurrency(order.triggerPrice)}
            </Text>
          </View>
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
          Tải thêm {Math.min(10, allOrders.length - displayedItems)} mục (
          {allOrders.length - displayedItems} còn lại)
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
      {/* Orders List */}
      <View style={{paddingHorizontal: 16 * scaleH}}>
        <FlatList
          data={displayedOrders}
          renderItem={renderOrderItem}
          keyExtractor={(item, index) =>
            `${item.apiKey}_${item.order.id}_${index}`
          }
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
                    Tổng Orders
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
                    Tổng số lênh:
                  </Text>
                  <Text color="white" size={14} font="medium">
                    {totalOrders}
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                  }}>
                  <Text color={COLORS.textDescription} size={14}>
                    Lênh hiển thị:
                  </Text>
                  <Text color="white" size={14} font="medium">
                    {
                      displayedOrders.filter(
                        order => order.order.status === 'open',
                      ).length
                    }
                    /
                    {
                      allOrders.filter(order => order.order.status === 'open')
                        .length
                    }
                  </Text>
                </View>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                }}>
                <Text font="bold" size={16} color="white" marginBottom={12}>
                  Danh sách lệnh ({displayedOrders.length}/{allOrders.length})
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
          showsVerticalScrollIndicator={false}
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

export default OrdersList;
