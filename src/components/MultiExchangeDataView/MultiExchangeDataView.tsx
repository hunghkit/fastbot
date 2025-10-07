import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import {useSelector} from 'react-redux';
import Text from '../Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import {
  useMultiExchangeData,
  useExchangeDataByKey,
} from '../../hooks/useMultiExchangeData';
import {
  selectExchanges,
  selectActiveExchanges,
} from '../../store/exchange/selectors';
import Reload from '../svg/Reload';
import CheckCircle from '../svg/CheckCircle';
import AlertCircle from '../svg/AlertCircle';

interface MultiExchangeDataViewProps {
  onExchangeSelect?: (exchangeKey: string) => void;
  showActions?: boolean;
  compact?: boolean;
}

const MultiExchangeDataView: React.FC<MultiExchangeDataViewProps> = ({
  onExchangeSelect,
  showActions = true,
  compact = false,
}) => {
  const {
    balances,
    positions,
    orders,
    totalBalance,
    totalPositions,
    totalOrders,
    stats,
    status,
    loading,
    errors,
    fetchAllData,
    clearAllErrors,
  } = useMultiExchangeData();

  const exchanges = useSelector(selectExchanges);
  const activeExchanges = useSelector(selectActiveExchanges);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // Auto-fetch data when component mounts
    if (activeExchanges.length > 0) {
      fetchAllData();
    }
  }, [activeExchanges.length, fetchAllData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchAllData();
    } catch (error) {
      console.error('Failed to refresh data:', error);
    } finally {
      setRefreshing(false);
    }
  }, [fetchAllData]);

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
        <Text color={COLORS.textDescription} size={14} center marginTop={8}>
          Hãy kết nối với exchange để xem dữ liệu
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{flex: 1}}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[COLORS.primaryColor]}
          tintColor={COLORS.primaryColor}
        />
      }>
      {/* Error Summary */}
      {status.hasAnyErrors && (
        <View
          style={{
            backgroundColor: COLORS.warning + '20',
            margin: 16 * scaleH,
            borderRadius: 12 * scaleH,
            padding: 16 * scaleH,
            borderWidth: 1,
            borderColor: COLORS.warning,
          }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 8 * scaleH,
            }}>
            <Text font="bold" size={16} color={COLORS.warning}>
              Có lỗi xảy ra
            </Text>
            <TouchableOpacity onPress={clearAllErrors}>
              <Text color={COLORS.warning} size={12}>
                Xóa lỗi
              </Text>
            </TouchableOpacity>
          </View>
          <Text color={COLORS.warning} size={14}>
            Một số exchange không thể tải dữ liệu. Vui lòng kiểm tra kết nối.
          </Text>
        </View>
      )}
    </ScrollView>
  );
};

export default MultiExchangeDataView;
