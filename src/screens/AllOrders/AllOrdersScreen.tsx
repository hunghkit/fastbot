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
import CommonHeader from '../../components/CommonHeader/CommonHeader';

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
      <CommonHeader
        title="Tất cả Orders"
        showBackButton={true}
        showReloadButton={true}
        showActionButton={true}
        actionButtonText="Cancel all"
        actionButtonColor={COLORS.warning}
        onBackPress={() => navigation.goBack()}
        onReloadPress={() => loadOrders()}
        onActionPress={handleCancelAll}
        loading={loading}
      />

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
