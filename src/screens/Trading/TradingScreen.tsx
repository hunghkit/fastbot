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
      {/* Tab Navigation */}
      <View
        style={{
          flexDirection: 'row',
          marginVertical: 16 * scaleH,
          paddingHorizontal: 16 * scaleH,
          gap: 8 * scaleH,
        }}>
        <TouchableOpacity
          onPress={() => setCurrentTab('positions')}
          style={{
            flex: 1,
            paddingVertical: 12 * scaleH,
            paddingHorizontal: 16 * scaleH,
            borderRadius: 8 * scaleH,
            backgroundColor:
              currentTab === 'positions' ? COLORS.buttonColor : 'transparent',
            borderWidth: 1,
            borderColor:
              currentTab === 'positions'
                ? COLORS.buttonColor
                : COLORS.inputPlaceHolder,
          }}>
          <Text
            font="medium"
            size={14}
            color={
              currentTab === 'positions' ? 'white' : COLORS.textDescription
            }
            center>
            Positions ({positions.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setCurrentTab('orders')}
          style={{
            flex: 1,
            paddingVertical: 12 * scaleH,
            paddingHorizontal: 16 * scaleH,
            borderRadius: 8 * scaleH,
            backgroundColor:
              currentTab === 'orders' ? COLORS.buttonColor : 'transparent',
            borderWidth: 1,
            borderColor:
              currentTab === 'orders'
                ? COLORS.buttonColor
                : COLORS.inputPlaceHolder,
          }}>
          <Text
            font="medium"
            size={14}
            color={currentTab === 'orders' ? 'white' : COLORS.textDescription}
            center>
            Orders ({orders.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView
        style={{flex: 1, paddingHorizontal: 16 * scaleH}}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.buttonColor]}
            tintColor={COLORS.buttonColor}
          />
        }>
        <TradingTips />
        {/* Content */}
        {currentTab === 'positions' ? (
          positionsLoading && positions.length === 0 ? (
            <View
              style={{
                alignItems: 'center',
                paddingVertical: 40 * scaleH,
              }}>
              <ActivityIndicator size="large" color={COLORS.buttonColor} />
              <Text
                color={COLORS.textDescription}
                size={14}
                font="medium"
                marginTop={8 * scaleH}>
                Đang tải positions...
              </Text>
            </View>
          ) : positions.length === 0 ? (
            <View
              style={{
                alignItems: 'center',
                paddingVertical: 40 * scaleH,
              }}>
              <Text color={COLORS.textDescription} size={16} font="medium">
                Không có position nào
              </Text>
              <Text
                color={COLORS.textDescription}
                size={14}
                marginTop={8 * scaleH}
                center>
                Bắt đầu trading để tạo position đầu tiên
              </Text>
            </View>
          ) : (
            <PositionsList
              positions={positions}
              loading={positionsLoading}
              error={null}
              onRefresh={loadPositions}
              onCloseAll={handleCloseAll}
            />
          )
        ) : ordersLoading && orders.length === 0 ? (
          <View
            style={{
              alignItems: 'center',
              paddingVertical: 40 * scaleH,
            }}>
            <ActivityIndicator size="large" color={COLORS.buttonColor} />
            <Text
              color={COLORS.textDescription}
              size={14}
              font="medium"
              marginTop={8 * scaleH}>
              Đang tải orders...
            </Text>
          </View>
        ) : orders.length === 0 ? (
          <View
            style={{
              alignItems: 'center',
              paddingVertical: 40 * scaleH,
            }}>
            <Text color={COLORS.textDescription} size={16} font="medium">
              Không có order nào
            </Text>
            <Text
              color={COLORS.textDescription}
              size={14}
              marginTop={8 * scaleH}
              center>
              Tạo order mới để bắt đầu trading
            </Text>
          </View>
        ) : (
          <OrdersList
            orders={orders}
            loading={ordersLoading}
            error={null}
            onRefresh={loadOrders}
            onCancelAll={handleCancelAll}
          />
        )}
      </ScrollView>
    </LayoutContainer>
  );
};

export default TradingScreen;
