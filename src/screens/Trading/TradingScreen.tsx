import React, {useState, useEffect} from 'react';
import {
  View,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import Text from '../../components/Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import LayoutContainer from '../../components/Layout/LayoutContainer';
import {useCCXTPositions, useCCXTOrders} from '../../store/ccxt/hooks';
import PositionsList from '../Dashboard/components/PositionsList';
import OrdersList from '../Dashboard/components/OrdersList';
import Reload from '../../components/svg/Reload';
import TradingTips from './components/TradingTips';
import CommonHeader from '../../components/CommonHeader/CommonHeader';
import MultiExchangeDataTabs from '../../components/MultiExchangeDataTabs/MultiExchangeDataTabs';

const TradingScreen: React.FC = () => {
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [currentTab, setCurrentTab] = useState<'positions' | 'orders'>(
    'positions',
  );

  const {
    positions,
    loading: positionsLoading,
    loadPositions,
  } = useCCXTPositions();
  const {orders, loading: ordersLoading, loadOrders} = useCCXTOrders();

  useEffect(() => {
    loadPositions();
    loadOrders();
  }, []);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    loadPositions();
    loadOrders();
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const handleCloseAll = () => {
    // TODO: Implement close all positions
    console.log('Close all positions');
  };

  const handleCancelAll = () => {
    // TODO: Implement cancel all orders
    console.log('Cancel all orders');
  };

  return (
    <LayoutContainer noBottomSafeArea>
      <CommonHeader
        title="Trading"
        subtitle="Quản lý positions và orders"
        showReloadButton={true}
        onReloadPress={() => {
          loadPositions();
          loadOrders();
        }}
        loading={positionsLoading || ordersLoading}
      />
      <MultiExchangeDataTabs
        onBalancePress={(exchangeKey, currency) => {
          console.log('Balance pressed:', exchangeKey, currency);
        }}
        onPositionPress={(exchangeKey, positionId) => {
          console.log('Position pressed:', exchangeKey, positionId);
        }}
        onOrderPress={(exchangeKey, orderId) => {
          console.log('Order pressed:', exchangeKey, orderId);
        }}
        showExchangeName={true}
        compact={false}
      />
    </LayoutContainer>
  );
};

export default TradingScreen;
