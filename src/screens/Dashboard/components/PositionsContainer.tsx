import {View, TouchableOpacity, Alert} from 'react-native';
import React, {useState, useEffect} from 'react';
import {useNavigation} from '@react-navigation/native';
import Text from '../../../components/Text/Text';
import {COLORS} from '../../../constants/theme';
import {scaleH} from '../../../utils/dimensions';
import {useCCXTPositions, useCCXTOrders} from '../../../store/ccxt/hooks';
import Reload from '../../../components/svg/Reload';
import PositionsList from './PositionsList';
import OrdersList from './OrdersList';

type PositionsProps = {
  refresh?: boolean;
};

const PositionsContainer: React.FC<PositionsProps> = ({refresh}) => {
  const navigation = useNavigation();
  const [currentTab, setCurrentTab] = useState<
    'positions' | 'orders' | 'copy' | 'bots' | 'assets'
  >('positions');
  const {positions, loading, error, loadPositions} = useCCXTPositions();
  const {
    orders,
    loading: ordersLoading,
    error: ordersError,
    loadOrders,
  } = useCCXTOrders();

  useEffect(() => {
    loadPositions();
    loadOrders();
  }, []);

  useEffect(() => {
    if (refresh) {
      loadPositions();
      loadOrders();
    }
  }, [refresh]);

  const handleCloseAll = () => {
    Alert.alert(
      'Đóng tất cả',
      'Bạn có chắc chắn muốn đóng tất cả các position?',
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Đóng tất cả',
          style: 'destructive',
          onPress: () => {
            // TODO: Implement close all positions
            console.log('Close all positions');
          },
        },
      ],
    );
  };

  const handleCancelAll = () => {
    Alert.alert('Hủy tất cả', 'Bạn có chắc chắn muốn hủy tất cả các orders?', [
      {text: 'Hủy', style: 'cancel'},
      {
        text: 'Hủy tất cả',
        style: 'destructive',
        onPress: () => {
          // TODO: Implement cancel all orders
          console.log('Cancel all orders');
        },
      },
    ]);
  };

  return (
    <View>
      <Text color="white" marginTop={20 * scaleH} size={20} font="bold">
        Futures
      </Text>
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
            {key: 'positions', label: `Positions(${positions.length})`},
            {key: 'orders', label: `Orders(${orders.length})`},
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
            onPress={() => {
              loadPositions();
              loadOrders();
            }}>
            <Reload loading={loading} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={currentTab === 'orders' ? handleCancelAll : handleCloseAll}
            style={{
              backgroundColor: COLORS.warning,
              paddingHorizontal: 12 * scaleH,
              paddingVertical: 6 * scaleH,
              borderRadius: 4 * scaleH,
            }}>
            <Text font="medium" size={12} color="white">
              {currentTab === 'orders' ? 'Cancel all' : 'Close all'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Filter and Actions */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          {/* <TouchableOpacity
            onPress={() => setShowCurrent(!showCurrent)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginRight: 16 * scaleH,
            }}>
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
                marginRight: 8 * scaleH,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              {showCurrent && (
                <Text color="white" size={10} font="bold">
                  ✓
                </Text>
              )}
            </View>
            <Text font="medium" size={14} color={COLORS.textDescription}>
              Show current
            </Text>
          </TouchableOpacity> */}
        </View>
      </View>

      {/* Content List */}
      {currentTab === 'positions' ? (
        <View>
          <PositionsList
            positions={positions.slice(0, 2)}
            loading={loading}
            error={error}
            onRefresh={loadPositions}
            onCloseAll={handleCloseAll}
          />
          {positions.length > 2 && (
            <TouchableOpacity
              onPress={() => navigation.navigate('AllPositions' as never)}
              style={{
                backgroundColor: COLORS.buttonColor,
                paddingVertical: 12 * scaleH,
                paddingHorizontal: 16 * scaleH,
                borderRadius: 8 * scaleH,
                alignItems: 'center',
              }}>
              <Text font="medium" size={14} color="white">
                Xem tất cả ({positions.length} positions)
              </Text>
            </TouchableOpacity>
          )}
        </View>
      ) : currentTab === 'orders' ? (
        <View>
          <OrdersList
            orders={orders.slice(0, 2)}
            loading={ordersLoading}
            error={ordersError}
            onRefresh={loadOrders}
            onCancelAll={handleCancelAll}
          />
          {orders.length > 2 && (
            <TouchableOpacity
              onPress={() => navigation.navigate('AllOrders' as never)}
              style={{
                backgroundColor: COLORS.buttonColor,
                paddingVertical: 12 * scaleH,
                paddingHorizontal: 16 * scaleH,
                borderRadius: 8 * scaleH,
                alignItems: 'center',
              }}>
              <Text font="medium" size={14} color="white">
                Xem tất cả ({orders.length} orders)
              </Text>
            </TouchableOpacity>
          )}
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
