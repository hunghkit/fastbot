import React, {useState, useEffect, useCallback} from 'react';
import {View, ScrollView, TouchableOpacity, RefreshControl} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import LayoutContainer from '../../components/Layout/LayoutContainer';
import Text from '../../components/Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import {useMultiExchangeData} from '../../hooks/useMultiExchangeData';
import BalanceList from '../../components/BalanceList/BalanceList';
import PositionsList from '../../components/PositionsList/PositionsList';
import OrdersList from '../../components/OrdersList/OrdersList';
import ArrowLeft from '../../components/svg/ArrowLeft';

type DataType = 'balance' | 'positions' | 'orders';

const ExchangeDataDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {dataType = 'balance'} = route.params as {dataType: DataType};

  const [refreshing, setRefreshing] = useState(false);
  const {fetchAllData} = useMultiExchangeData();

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

  const getTitle = () => {
    switch (dataType) {
      case 'balance':
        return 'Chi tiết Balance';
      case 'positions':
        return 'Chi tiết Positions';
      case 'orders':
        return 'Chi tiết Orders';
      default:
        return 'Chi tiết dữ liệu';
    }
  };

  const renderContent = () => {
    switch (dataType) {
      case 'balance':
        return (
          <BalanceList
            onBalancePress={(exchangeKey, currency) => {
              console.log('Balance detail pressed:', exchangeKey, currency);
            }}
            showExchangeName={true}
            compact={false}
          />
        );
      case 'positions':
        return (
          <PositionsList
            onPositionPress={(exchangeKey, positionId) => {
              console.log('Position detail pressed:', exchangeKey, positionId);
            }}
            showExchangeName={true}
            compact={false}
          />
        );
      case 'orders':
        return (
          <OrdersList
            onOrderPress={(exchangeKey, orderId) => {
              console.log('Order detail pressed:', exchangeKey, orderId);
            }}
            showExchangeName={true}
            compact={false}
          />
        );
      default:
        return null;
    }
  };

  return (
    <LayoutContainer>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 16 * scaleH,
          paddingVertical: 12 * scaleH,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.border,
        }}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{marginRight: 16 * scaleH}}>
          <ArrowLeft />
        </TouchableOpacity>
        <Text font="bold" size={18} color="white" style={{flex: 1}}>
          {getTitle()}
        </Text>
      </View>

      {/* Content */}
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
        <View style={{height: 16}} />
        {renderContent()}
      </ScrollView>
    </LayoutContainer>
  );
};

export default ExchangeDataDetailScreen;
