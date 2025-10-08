import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  FlatList,
  Text as RNText,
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

interface BalanceListProps {
  onBalancePress?: (exchangeKey: string, currency: string) => void;
  showExchangeName?: boolean;
  compact?: boolean;
}

const BalanceList: React.FC<BalanceListProps> = ({
  onBalancePress,
  showExchangeName = true,
  compact = false,
}) => {
  const {balances, totalBalance, loading, errors, fetchAllData} =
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
      console.error('Failed to refresh balance data:', error);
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

  const formatCurrency = (amount: number, currency: string = 'USDT') => {
    return `${amount.toFixed(2)} ${currency}`;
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

  // Flatten balances for display (only default exchange)
  const allBalances = React.useMemo(() => {
    const balanceList: Array<{
      exchangeKey: string;
      exchangeName: string;
      currency: string;
      balance: any;
      apiKey: string;
    }> = [];

    Object.entries(balances).forEach(([apiKey, exchangeBalance]) => {
      const exchange = activeExchanges.find(ex => ex.apiKey === apiKey);
      // Only show balances from the selected/default exchange
      if (exchange) {
        Object.entries(exchangeBalance).forEach(([currency, balance]) => {
          if (balance.total > 0) {
            balanceList.push({
              exchangeKey: exchange.exchangeKey.toLowerCase(),
              exchangeName: exchange.exchangeName,
              currency,
              balance,
              apiKey,
            });
          }
        });
      }
    });

    return balanceList.sort((a, b) => b.balance.total - a.balance.total);
  }, [balances, activeExchanges, selectedExchange?.id]);

  // Get displayed balances
  const displayedBalances = allBalances.slice(0, displayedItems);
  const hasMore = displayedItems < allBalances.length;

  const renderBalanceItem = ({item}: {item: any}) => {
    const isLoading = loading.balanceLoading[item.apiKey] || false;
    const hasError = Boolean(errors.balanceErrors[item.apiKey]);

    return (
      <TouchableOpacity
        onPress={() => onBalancePress?.(item.exchangeKey, item.currency)}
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
          }}>
          <View style={{flex: 1}}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 4 * scaleH,
              }}>
              <Text font="bold" size={16} color="white">
                {item.currency}
              </Text>
              {showExchangeName && (
                <Text size={12} color={COLORS.textDescription} marginLeft={8}>
                  ({item.exchangeName})
                </Text>
              )}
            </View>

            {!compact && (
              <View style={{marginBottom: 4 * scaleH}}>
                <Text color={COLORS.textDescription} size={12}>
                  Free: {formatCurrency(item.balance.free, item.currency)}
                </Text>
                <Text color={COLORS.textDescription} size={12}>
                  Used: {formatCurrency(item.balance.used, item.currency)}
                </Text>
              </View>
            )}

            <Text font="bold" size={18} color={COLORS.primaryColor}>
              {formatCurrency(item.balance.total, item.currency)}
            </Text>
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
          Tải thêm {Math.min(10, allBalances.length - displayedItems)} mục (
          {allBalances.length - displayedItems} còn lại)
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
      <FlatList
        data={displayedBalances}
        renderItem={renderBalanceItem}
        keyExtractor={(item, index) =>
          `${item.apiKey}_${item.currency}_${index}`
        }
        contentContainerStyle={{paddingHorizontal: 16 * scaleH}}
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
                  Số dư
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
                  USDT:
                </Text>
                <Text color="white" size={14} font="medium">
                  {formatCurrency(totalBalance.USDT || 0)}
                </Text>
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                }}>
                <Text color={COLORS.textDescription} size={14}>
                  Tổng số cặp:
                </Text>
                <Text color="white" size={14} font="medium">
                  {displayedBalances.length}/{allBalances.length}
                </Text>
              </View>
            </View>
            <View>
              <Text font="bold" size={16} color="white" marginBottom={12}>
                Danh sách số dư ({displayedBalances.length}/{allBalances.length}
                )
              </Text>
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
  );
};

export default BalanceList;
