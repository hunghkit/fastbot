import {View, TouchableOpacity, Alert} from 'react-native';
import React, {useState, useEffect} from 'react';
import {useNavigation} from '@react-navigation/native';
import {useSelector} from 'react-redux';
import Text from '../../../components/Text/Text';
import {COLORS} from '../../../constants/theme';
import {scaleH} from '../../../utils/dimensions';
import {useMultiExchangeData} from '../../../hooks/useMultiExchangeData';
import {
  selectActiveExchanges,
  selectSelectedExchange,
} from '../../../store/exchange/selectors';
import Reload from '../../../components/svg/Reload';
import PositionsList from './PositionsList';
import OrdersList from './OrdersList';
import ExchangeFilter from '../../../components/ExchangeFilter/ExchangeFilter';
import ExchangeFilterSummary from '../../../components/ExchangeFilterSummary/ExchangeFilterSummary';

type PositionsProps = {
  limit?: number;
  // Removed refresh prop as it's now handled by multi-exchange data
};

const PositionsContainer: React.FC<PositionsProps> = ({limit = 1}) => {
  const navigation = useNavigation();
  const [currentTab, setCurrentTab] = useState<
    'positions' | 'orders' | 'copy' | 'bots' | 'assets'
  >('positions');

  // Exchange filter state
  const [selectedExchanges, setSelectedExchanges] = useState<string[]>([]);

  // Multi-exchange data
  const {
    positions: multiPositions,
    orders: multiOrders,
    totalPositions,
    totalOrders,
    loading,
    errors,
    fetchAllData,
  } = useMultiExchangeData();

  const activeExchanges = useSelector(selectActiveExchanges);
  const selectedExchange = useSelector(selectSelectedExchange);

  // Initialize selected exchanges with all exchanges on mount
  React.useEffect(() => {
    if (activeExchanges.length > 0 && selectedExchanges.length === 0) {
      setSelectedExchanges(activeExchanges.map(ex => ex.id));
    }
  }, [activeExchanges.length]);

  // Flatten positions from selected exchanges only
  const allPositions = React.useMemo(() => {
    const positionList: any[] = [];
    Object.entries(multiPositions).forEach(([apiKey, exchangePositions]) => {
      const exchange = activeExchanges.find(ex => ex.apiKey === apiKey);
      if (exchange && selectedExchanges.includes(exchange.id)) {
        exchangePositions.forEach(position => {
          if (position.size > 0) {
            positionList.push({
              ...position,
              exchangeName: exchange.exchangeName,
              exchangeKey: exchange.exchangeKey,
              apiKey,
              exchangeId: exchange.id,
            });
          }
        });
      }
    });
    return positionList.sort((a, b) => b.unrealizedPnl - a.unrealizedPnl);
  }, [multiPositions, activeExchanges, selectedExchanges]);

  // Flatten orders from selected exchanges only
  const allOrders = React.useMemo(() => {
    const orderList: any[] = [];
    Object.entries(multiOrders).forEach(([apiKey, exchangeOrders]) => {
      const exchange = activeExchanges.find(ex => ex.apiKey === apiKey);
      if (exchange && selectedExchanges.includes(exchange.id)) {
        exchangeOrders.forEach(order => {
          orderList.push({
            ...order,
            exchangeName: exchange.exchangeName,
            exchangeKey: exchange.exchangeKey,
            apiKey,
            exchangeId: exchange.id,
          });
        });
      }
    });
    return orderList.sort((a, b) => b.timestamp - a.timestamp);
  }, [multiOrders, activeExchanges, selectedExchanges]);

  // Combined loading state
  const isLoading =
    (loading.positionsLoading &&
      Object.values(loading.positionsLoading).some(Boolean)) ||
    (loading.ordersLoading &&
      Object.values(loading.ordersLoading).some(Boolean));

  // Combined error state
  const hasError =
    Object.values(errors.positionsErrors).some(Boolean) ||
    Object.values(errors.ordersErrors).some(Boolean);

  useEffect(() => {
    if (activeExchanges.length > 0) {
      fetchAllData();
    }
  }, [activeExchanges.length, fetchAllData]);

  const handleRefresh = () => {
    if (activeExchanges.length > 0) {
      fetchAllData();
    }
  };

  // Exchange filter handlers
  const handleExchangeToggle = (exchangeId: string) => {
    setSelectedExchanges(prev =>
      prev.includes(exchangeId)
        ? prev.filter(id => id !== exchangeId)
        : [...prev, exchangeId],
    );
  };

  const handleSelectAll = () => {
    setSelectedExchanges(activeExchanges.map(ex => ex.id));
  };

  const handleSelectNone = () => {
    setSelectedExchanges([]);
  };

  const handleSelectDefault = () => {
    if (selectedExchange) {
      setSelectedExchanges([selectedExchange.id]);
    }
  };

  const handleClearFilter = () => {
    setSelectedExchanges(activeExchanges.map(ex => ex.id));
  };
  const handleCloseAll = () => {
    Alert.alert(
      'Đóng tất cả',
      `Bạn có chắc chắn muốn đóng tất cả ${allPositions.length} positions từ ${activeExchanges.length} exchanges?`,
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Đóng tất cả',
          style: 'destructive',
          onPress: () => {
            // TODO: Implement close all positions across exchanges
            console.log('Close all positions from all exchanges');
          },
        },
      ],
    );
  };

  const handleCancelAll = () => {
    Alert.alert(
      'Hủy tất cả',
      `Bạn có chắc chắn muốn hủy tất cả ${allOrders.length} orders từ ${activeExchanges.length} exchanges?`,
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Hủy tất cả',
          style: 'destructive',
          onPress: () => {
            // TODO: Implement cancel all orders across exchanges
            console.log('Cancel all orders from all exchanges');
          },
        },
      ],
    );
  };

  return (
    <View>
      <Text
        color="white"
        marginTop={20 * scaleH}
        marginBottom={20 * scaleH}
        size={20}
        font="bold">
        Futures
      </Text>
      {/* Exchange Filter */}
      {activeExchanges.length > 0 && (
        <ExchangeFilter
          selectedExchanges={selectedExchanges}
          onExchangeToggle={handleExchangeToggle}
          onSelectAll={handleSelectAll}
          onSelectNone={handleSelectNone}
          onSelectDefault={handleSelectDefault}
          compact={true}
        />
      )}

      {/* Multi-Exchange Summary */}
      {activeExchanges.length > 0 && (
        <View
          style={{
            backgroundColor: COLORS.darkerColor,
            borderRadius: 12 * scaleH,
            padding: 16 * scaleH,
            marginBottom: 16 * scaleH,
          }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12 * scaleH,
            }}>
            <Text font="bold" size={16} color="white">
              Tổng quan Multi-Exchange
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {selectedExchanges.length}/{activeExchanges.length} exchanges
            </Text>
          </View>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 8 * scaleH,
            }}>
            <Text color={COLORS.textDescription} size={14}>
              Positions đã lọc:
            </Text>
            <Text color="white" size={14} font="medium">
              {allPositions.length}
            </Text>
          </View>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}>
            <Text color={COLORS.textDescription} size={14}>
              Orders đã lọc:
            </Text>
            <Text color="white" size={14} font="medium">
              {allOrders.length}
            </Text>
          </View>
        </View>
      )}

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16 * scaleH,
        }}>
        <View
          style={{
            flexDirection: 'row',
            marginTop: 20 * scaleH,
            marginBottom: 16 * scaleH,
            gap: 16 * scaleH,
          }}>
          {[
            {key: 'positions', label: `Positions(${allPositions.length})`},
            {key: 'orders', label: `Orders(${allOrders.length})`},
          ].map(tab => (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setCurrentTab(tab.key as any)}
              style={{
                paddingVertical: 8 * scaleH,
                paddingHorizontal: 12 * scaleH,
                borderRadius: 6 * scaleH,
                backgroundColor:
                  currentTab === tab.key ? COLORS.buttonColor : 'transparent',
              }}>
              <Text
                font="medium"
                size={14}
                color={
                  currentTab === tab.key ? 'white' : COLORS.inputPlaceHolder
                }>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12 * scaleH,
          }}>
          <TouchableOpacity
            onPress={() =>
              (navigation as any).navigate('ExchangeDataDetail', {
                dataType: currentTab === 'orders' ? 'orders' : 'positions',
              })
            }
            style={{
              paddingVertical: 6 * scaleH,
              borderRadius: 4 * scaleH,
            }}>
            <Text font="medium" size={12} color="white">
              Xem tất cả
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              handleRefresh();
            }}>
            <Reload loading={isLoading} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Content List */}
      {activeExchanges.length === 0 ? (
        <View style={{alignItems: 'center', marginTop: 50 * scaleH}}>
          <Text color={COLORS.textDescription} size={16} font="medium">
            Chưa có exchange nào được kết nối
          </Text>
          <Text color={COLORS.textDescription} size={14} center marginTop={8}>
            Hãy kết nối với exchange để xem positions và orders
          </Text>
        </View>
      ) : currentTab === 'positions' ? (
        <View>
          <PositionsList
            positions={allPositions.slice(0, limit)} // Show first 3 positions
            loading={isLoading}
            error={
              hasError ? 'Có lỗi khi tải dữ liệu từ một số exchanges' : null
            }
            onRefresh={handleRefresh}
            onCloseAll={handleCloseAll}
          />
        </View>
      ) : currentTab === 'orders' ? (
        <View>
          <OrdersList
            orders={allOrders.slice(0, limit)} // Show first 3 orders
            loading={isLoading}
            error={
              hasError ? 'Có lỗi khi tải dữ liệu từ một số exchanges' : null
            }
            onRefresh={handleRefresh}
            onCancelAll={handleCancelAll}
          />
        </View>
      ) : (
        <View style={{alignItems: 'center', marginTop: 50 * scaleH}}>
          <Text color={COLORS.textDescription} size={16} font="medium">
            Tính năng đang phát triển
          </Text>
        </View>
      )}
    </View>
  );
};

export default React.memo(PositionsContainer);
