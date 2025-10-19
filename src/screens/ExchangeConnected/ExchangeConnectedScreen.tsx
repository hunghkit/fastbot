import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Image,
} from 'react-native';
import {useSelector, useDispatch} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import LayoutContainer from '../../components/Layout/LayoutContainer';
import Text from '../../components/Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import {images} from '../../constants';
import {
  selectExchanges,
  selectHasExchanges,
  selectHasActiveExchanges,
  selectExchangeStats,
} from '../../store/exchange/selectors';
import {removeExchange, selectExchange} from '../../store/exchange';
import {useExchangeConnection} from '../../hooks/useExchangeConnection';
import ExchangeList from '../../components/ExchangeList/ExchangeList';
import ArrowLeft from '../../components/svg/ArrowLeft';
import Reload from '../../components/svg/Reload';
import ModalConnect from '../../components/ModalConnect/ModalConnect';
import {useMultiExchangeData} from '../../hooks/useMultiExchangeData';

const ExchangeConnectedScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [showConnect, setShowConnect] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState(false);
  const {balances, positions, orders} = useMultiExchangeData();

  // Redux selectors
  const exchanges = useSelector(selectExchanges);
  const hasExchanges = useSelector(selectHasExchanges);
  const hasActiveExchanges = useSelector(selectHasActiveExchanges);
  const stats = useSelector(selectExchangeStats);

  const {connectExchange, disconnectExchange} = useExchangeConnection();

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    // Simulate refresh delay
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const handleDisconnect = useCallback(
    (exchangeId: string, exchangeName: string) => {
      Alert.alert(
        'Ngắt kết nối',
        `Bạn có chắc chắn muốn ngắt kết nối với ${exchangeName}?`,
        [
          {text: 'Hủy', style: 'cancel'},
          {
            text: 'Ngắt kết nối',
            style: 'destructive',
            onPress: () => {
              dispatch(removeExchange(exchangeId));
            },
          },
        ],
      );
    },
    [dispatch],
  );

  const handleSelectExchange = useCallback(
    (exchangeId: string) => {
      dispatch(selectExchange(exchangeId));
    },
    [dispatch],
  );

  const getStatusColor = (isActive: boolean) => {
    return isActive ? COLORS.textGreen : COLORS.warning;
  };

  if (!hasExchanges) {
    return (
      <LayoutContainer>
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 20 * scaleH,
          }}>
          <Image
            source={images.wallet_container_empty}
            style={{
              width: 200 * scaleH,
              height: 150 * scaleH,
              marginBottom: 20 * scaleH,
            }}
            resizeMode="contain"
          />
          <Text font="bold" size={24} color="white" center marginBottom={10}>
            Chưa kết nối Exchange
          </Text>
          <Text
            color={COLORS.textDescription}
            size={16}
            center
            marginBottom={30}>
            Hãy kết nối với sàn giao dịch để bắt đầu trading
          </Text>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={{
              backgroundColor: COLORS.primaryColor,
              paddingVertical: 12 * scaleH,
              paddingHorizontal: 24 * scaleH,
              borderRadius: 8 * scaleH,
            }}>
            <Text font="medium" size={16} color="white">
              Quay lại Dashboard
            </Text>
          </TouchableOpacity>
        </View>
      </LayoutContainer>
    );
  }

  const _exchanges = [...exchanges].map(exchange => {
    return {
      ...exchange,
      balances: balances[exchange.apiKey],
      positions: positions[exchange.apiKey],
      orders: orders[exchange.apiKey],
    };
  });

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
          Exchange Connections
        </Text>
        <TouchableOpacity onPress={onRefresh}>
          <Reload loading={refreshing} />
        </TouchableOpacity>
      </View>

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
        {/* Stats Overview */}
        <View
          style={{
            backgroundColor: COLORS.darkerColor,
            margin: 16 * scaleH,
            borderRadius: 12 * scaleH,
            padding: 16 * scaleH,
          }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 12 * scaleH,
              justifyContent: 'space-between',
            }}>
            <Text font="bold" size={18} color="white" marginBottom={12}>
              Tổng quan kết nối
            </Text>
            <TouchableOpacity
              onPress={() => setShowConnect(true)}
              style={{
                backgroundColor: COLORS.buttonColor,
                paddingVertical: 8 * scaleH,
                paddingHorizontal: 16 * scaleH,
                borderRadius: 8 * scaleH,
                alignItems: 'center',
              }}>
              <Text font="bold" size={16} color="white">
                Kết nối
              </Text>
            </TouchableOpacity>
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 8 * scaleH,
            }}>
            <Text color={COLORS.textDescription} size={14}>
              Tổng số Exchange:
            </Text>
            <Text color="white" size={14} font="medium">
              {stats.total}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 8 * scaleH,
            }}>
            <Text color={COLORS.textDescription} size={14}>
              Đang hoạt động:
            </Text>
            <Text color={COLORS.textGreen} size={14} font="medium">
              {stats.active}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}>
            <Text color={COLORS.textDescription} size={14}>
              Trạng thái:
            </Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4 * scaleH,
              }}>
              <View
                style={{
                  width: 6 * scaleH,
                  height: 6 * scaleH,
                  borderRadius: 3 * scaleH,
                  backgroundColor: getStatusColor(hasActiveExchanges),
                }}
              />
              <Text
                color={getStatusColor(hasActiveExchanges)}
                size={14}
                font="medium">
                {hasActiveExchanges ? 'Đã kết nối' : 'Chưa kết nối'}
              </Text>
            </View>
          </View>
        </View>

        {/* Exchange List */}
        <View style={{paddingHorizontal: 16 * scaleH, flex: 1}}>
          <Text font="bold" size={16} color="white" marginBottom={12}>
            Quản lý Exchange ({exchanges.length})
          </Text>

          <ExchangeList
            onExchangeSelect={handleSelectExchange}
            showActions={true}
            compact={false}
            exchanges={_exchanges}
          />
        </View>
      </ScrollView>

      <ModalConnect
        showConnect={showConnect}
        setShowConnect={value => setShowConnect(value)}
      />
    </LayoutContainer>
  );
};

export default ExchangeConnectedScreen;
