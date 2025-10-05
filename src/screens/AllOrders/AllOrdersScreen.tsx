import {View, TouchableOpacity, StatusBar} from 'react-native';
import React, {useEffect} from 'react';
import {useNavigation} from '@react-navigation/native';
import Text from '../../components/Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import {useCCXTOrders} from '../../store/ccxt/hooks';
import Reload from '../../components/svg/Reload';
import OrdersList from '../Dashboard/components/OrdersList';
import ArrowLeft from '../../components/svg/ArrowLeft';
import LayoutContainer from '../../components/Layout/LayoutContainer';

const AllOrdersScreen: React.FC = () => {
  const navigation = useNavigation();
  const {orders, loading, error, loadOrders} = useCCXTOrders();

  useEffect(() => {
    loadOrders();
  }, []);

  const handleCancelAll = () => {
    // TODO: Implement cancel all orders
    console.log('Cancel all orders');
  };

  return (
    <LayoutContainer padding={0}>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 30 * scaleH,
          paddingHorizontal: 20 * scaleH,
          paddingBottom: 20 * scaleH,
        }}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8 * scaleH,
          }}>
          <ArrowLeft />
          <Text size={18} font="bold" color="white">
            Tất cả Orders
          </Text>
        </TouchableOpacity>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12 * scaleH,
          }}>
          <TouchableOpacity
            onPress={() => {
              loadOrders();
            }}>
            <Reload loading={loading} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleCancelAll}
            style={{
              backgroundColor: COLORS.warning,
              paddingHorizontal: 12 * scaleH,
              paddingVertical: 6 * scaleH,
              borderRadius: 4 * scaleH,
            }}>
            <Text font="medium" size={12} color="white">
              Cancel all
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <View style={{flex: 1, paddingHorizontal: 20 * scaleH}}>
        <OrdersList
          orders={orders}
          loading={loading}
          error={error}
          onRefresh={loadOrders}
          onCancelAll={handleCancelAll}
        />
      </View>
    </LayoutContainer>
  );
};

export default AllOrdersScreen;
