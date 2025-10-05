import {
  View,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import React from 'react';
import {useNavigation} from '@react-navigation/native';
import Text from '../../../components/Text/Text';
import {COLORS} from '../../../constants/theme';
import {scaleH} from '../../../utils/dimensions';
import {Order} from '../../../store/ccxt/index';

type OrdersListProps = {
  orders: Order[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onCancelAll: () => void;
};

const OrdersList: React.FC<OrdersListProps> = ({
  orders,
  loading,
  error,
  onRefresh,
  onCancelAll,
}) => {
  const navigation = useNavigation();

  const handleOrderPress = (order: Order) => {
    (navigation as any).navigate('CurrencyDetailScreen', {
      symbol: order.symbol,
    });
  };

  const handleModifyOrder = (order: Order) => {
    Alert.alert('Chỉnh sửa Order', `Chỉnh sửa order ${order.symbol}`, [
      {text: 'Hủy', style: 'cancel'},
      {
        text: 'Chỉnh sửa',
        onPress: () => {
          // TODO: Implement modify order
          console.log('Modify order', order.id);
        },
      },
    ]);
  };

  const handleCancelOrder = (order: Order) => {
    Alert.alert('Hủy Order', `Hủy order ${order.symbol}?`, [
      {text: 'Hủy', style: 'cancel'},
      {
        text: 'Hủy Order',
        style: 'destructive',
        onPress: () => {
          // TODO: Implement cancel order
          console.log('Cancel order', order.id);
        },
      },
    ]);
  };

  const formatNumber = (num: number, decimals: number = 2) => {
    return !num ? '0' : parseFloat(num?.toString()).toFixed(decimals);
  };

  const formatDateTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const getOrderSideColor = (side: string) => {
    if (side.includes('buy') || side.includes('long')) {
      return COLORS.success;
    }
    return COLORS.warning;
  };

  const renderOrder = (order: Order) => (
    <TouchableOpacity
      key={order.id}
      onPress={() => handleOrderPress(order)}
      style={{
        backgroundColor: COLORS.darkerColor,
        borderRadius: 12 * scaleH,
        padding: 16 * scaleH,
        marginBottom: 12 * scaleH,
      }}>
      {/* Header */}
      <View
        style={{
          marginBottom: 12 * scaleH,
        }}>
        <View
          style={{
            flexDirection: 'row',
            marginBottom: 8 * scaleH,
          }}>
          <View style={{flexGrow: 1}}>
            <Text size={14} color="white">
              {order.symbol}
            </Text>
          </View>
          <Text size={14} color="white" right>
            {formatDateTime(order.timestamp)}
          </Text>
        </View>
        <View style={{flexDirection: 'row', gap: 8 * scaleH}}>
          <View
            style={{
              backgroundColor: getOrderSideColor(order.side),
              paddingHorizontal: 8 * scaleH,
              paddingVertical: 4 * scaleH,
              borderRadius: 4 * scaleH,
            }}>
            <Text font="medium" size={12} color="white">
              {order.side.includes('sell') ? 'Close short' : 'Close long'}
            </Text>
          </View>
          <View
            style={{
              backgroundColor: COLORS.warning,
              paddingHorizontal: 8 * scaleH,
              paddingVertical: 4 * scaleH,
              borderRadius: 4 * scaleH,
            }}>
            <Text font="medium" size={12} color="white">
              {order.leverage}x
            </Text>
          </View>
          <View
            style={{
              backgroundColor: COLORS.inputPlaceHolder,
              paddingHorizontal: 8 * scaleH,
              paddingVertical: 4 * scaleH,
              borderRadius: 4 * scaleH,
            }}>
            <Text font="medium" size={12} color="white">
              {order.marginMode === 'cross' ? 'Cross' : 'Isolated'}
            </Text>
          </View>
          <View
            style={{
              backgroundColor: COLORS.buttonColor,
              paddingHorizontal: 8 * scaleH,
              paddingVertical: 4 * scaleH,
              borderRadius: 4 * scaleH,
            }}>
            <Text font="medium" size={12} color="white">
              TP/SL
            </Text>
          </View>
          <View
            style={{
              backgroundColor: COLORS.inputPlaceHolder,
              paddingHorizontal: 8 * scaleH,
              paddingVertical: 4 * scaleH,
              borderRadius: 4 * scaleH,
            }}>
            <Text font="medium" size={12} color="white">
              USDT
            </Text>
          </View>
        </View>
      </View>
      <View
        style={{
          flexDirection: 'row',
          gap: 8 * scaleH,
          justifyContent: 'space-between',
          marginBottom: 8 * scaleH,
        }}>
        {/* Trigger Price */}
        <View>
          <Text size={12} color={COLORS.textDescription}>
            Trigger price:
          </Text>
          <Text size={12} color="white">
            {order.triggerPrice
              ? `${order.triggerPrice >= 0 ? '≥' : '≤'}${formatNumber(
                  order.triggerPrice,
                )}`
              : 'N/A'}
          </Text>
        </View>
        {/* Order Quantity */}
        <View>
          <Text size={12} color={COLORS.textDescription}>
            Order quantity:
          </Text>
          <Text size={12} color="white">
            {formatNumber(order.amount, 4)}
          </Text>
        </View>
        {/* Execute Price */}
        <View>
          <Text size={12} color={COLORS.textDescription}>
            Execute price:
          </Text>
          <Text size={12} color="white">
            {order.executePrice || 'Market price'}
          </Text>
        </View>
      </View>
      <View
        style={{
          flexDirection: 'row',
          gap: 8 * scaleH,
          justifyContent: 'space-between',
        }}>
        {/* Reduce Only */}
        <View>
          <Text size={12} color={COLORS.textDescription}>
            Reduce-only:
          </Text>
          <Text size={12} color="white">
            {order.reduceOnly ? 'Yes' : 'No'}
          </Text>
        </View>

        {/* Trigger Types */}
        <View>
          <Text size={12} color={COLORS.textDescription} right>
            Trigger types:
          </Text>
          <Text size={12} color="white" right>
            {order.triggerType || 'Market price'}
          </Text>
        </View>
      </View>
      {/* Action Buttons */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginTop: 12 * scaleH,
          gap: 8 * scaleH,
        }}>
        <TouchableOpacity
          onPress={() => handleModifyOrder(order)}
          style={{
            flex: 1,
            backgroundColor: COLORS.buttonColor,
            paddingVertical: 8 * scaleH,
            borderRadius: 6 * scaleH,
            alignItems: 'center',
          }}>
          <Text font="medium" size={14} color="white">
            Modify
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handleCancelOrder(order)}
          style={{
            flex: 1,
            backgroundColor: COLORS.warning,
            paddingVertical: 8 * scaleH,
            borderRadius: 6 * scaleH,
            alignItems: 'center',
          }}>
          <Text font="medium" size={14} color="white">
            Cancel
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  if (loading && orders.length === 0) {
    return (
      <ActivityIndicator
        style={{marginVertical: 30 * scaleH}}
        size="large"
        color={COLORS.buttonColor}
      />
    );
  }

  if (error) {
    return (
      <View style={{alignItems: 'center', marginTop: 50 * scaleH}}>
        <Text color={COLORS.warning} size={16} font="medium">
          Lỗi: {error}
        </Text>
        <TouchableOpacity
          onPress={onRefresh}
          style={{
            marginTop: 16 * scaleH,
            backgroundColor: COLORS.buttonColor,
            paddingHorizontal: 16 * scaleH,
            paddingVertical: 8 * scaleH,
            borderRadius: 6 * scaleH,
          }}>
          <Text font="medium" size={14} color="white">
            Thử lại
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (orders.length === 0) {
    return (
      <View style={{alignItems: 'center', marginVertical: 30 * scaleH}}>
        <Text color={COLORS.textDescription} size={16} font="medium">
          Không có order nào
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{paddingBottom: 20 * scaleH}}>
      {orders.map(renderOrder)}
    </ScrollView>
  );
};

export default React.memo(OrdersList);
