import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import React, {useState, useEffect} from 'react';
import Text from '../../components/Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import {
  useCCXTCurrencyDetail,
  useCCXTPositions,
  useCCXTOrders,
} from '../../store/ccxt/hooks';
import LayoutContainer from '../../components/Layout/LayoutContainer';
import TradingViewChart from '../../components/Chart/TradingViewChart';
import PositionsList from '../Dashboard/components/PositionsList';
import OrdersList from '../Dashboard/components/OrdersList';

type CurrencyDetailScreenProps = {
  navigation: any;
  route: any;
};

const CurrencyDetailScreen: React.FC<CurrencyDetailScreenProps> = ({
  navigation,
  route,
}) => {
  const {symbol = 'BTCUSDT'} = route.params || {};
  const {currencyDetail, loading, error, loadCurrencyDetail} =
    useCCXTCurrencyDetail();
  const {
    positions,
    loading: positionsLoading,
    loadPositions,
  } = useCCXTPositions();
  const {orders, loading: ordersLoading, loadOrders} = useCCXTOrders();
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [showDropdown, setShowDropdown] = useState<boolean>(false);
  const [currentTab, setCurrentTab] = useState<'positions' | 'orders'>(
    'positions',
  );

  useEffect(() => {
    loadCurrencyDetail(symbol);
    loadPositions();
    loadOrders();
  }, [symbol]);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    loadCurrencyDetail(symbol);
    loadPositions();
    loadOrders();
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, [symbol]);

  const formatNumber = (num: number, decimals: number = 2) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(num);
  };

  const formatPercentage = (num: number) => {
    return `${num >= 0 ? '+' : ''}${num.toFixed(2)}%`;
  };

  const formatVolume = (num: number) => {
    if (num >= 1000000000) {
      return `${(num / 1000000000).toFixed(2)}B`;
    } else if (num >= 1000000) {
      return `${(num / 1000000).toFixed(2)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(2)}K`;
    }
    return formatNumber(num);
  };

  const getChangeColor = (change: number) => {
    return change >= 0 ? COLORS.textGreen : COLORS.warning;
  };

  const handleSymbolSelect = (newSymbol: string) => {
    setShowDropdown(false);
    navigation.setParams({symbol: newSymbol});
  };

  const handleChartPress = () => {
    Alert.alert('Chart', `Mở chart cho ${symbol}`, [{text: 'OK'}]);
  };

  const handleMenuPress = () => {
    Alert.alert('Menu', 'Menu options', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Settings'},
      {text: 'Alerts'},
    ]);
  };

  const handleBackPress = () => {
    navigation.goBack();
  };

  // Filter positions and orders by current symbol
  const filteredPositions = positions.filter(
    position => position.symbol === symbol,
  );
  const filteredOrders = orders.filter(order => order.symbol === symbol);

  const handleCloseAll = () => {
    Alert.alert(
      'Đóng tất cả',
      `Bạn có chắc chắn muốn đóng tất cả các position cho ${symbol}?`,
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Đóng tất cả',
          style: 'destructive',
          onPress: () => {
            // TODO: Implement close all positions for this symbol
            console.log('Close all positions for', symbol);
          },
        },
      ],
    );
  };

  const handleCancelAll = () => {
    Alert.alert(
      'Hủy tất cả',
      `Bạn có chắc chắn muốn hủy tất cả các orders cho ${symbol}?`,
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Hủy tất cả',
          style: 'destructive',
          onPress: () => {
            // TODO: Implement cancel all orders for this symbol
            console.log('Cancel all orders for', symbol);
          },
        },
      ],
    );
  };

  // if (!currencyDetail) {
  //   return (
  //     <LayoutContainer>
  //       <View
  //         style={{
  //           flex: 1,
  //           justifyContent: 'center',
  //           alignItems: 'center',
  //           backgroundColor: COLORS.darkerColor,
  //         }}>
  //         <Text color={COLORS.textDescription} size={16} font="medium">
  //           Không có dữ liệu
  //         </Text>
  //       </View>
  //     </LayoutContainer>
  //   );
  // }

  return (
    <LayoutContainer padding={0}>
      {/* Header */}
      <View
        style={{
          paddingHorizontal: 16 * scaleH,
          paddingVertical: 12 * scaleH,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.inputPlaceHolder,
        }}>
        {/* Top Navigation */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12 * scaleH,
          }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8 * scaleH,
            }}>
            <TouchableOpacity onPress={handleBackPress}>
              <Text color={COLORS.buttonColor} size={18} font="bold">
                ←
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowDropdown(!showDropdown)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 12 * scaleH,
                paddingVertical: 8 * scaleH,
                borderRadius: 6 * scaleH,
              }}>
              <Text font="bold" size={16} color="white">
                {currencyDetail?.symbol}
              </Text>
            </TouchableOpacity>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8 * scaleH,
            }}>
            <TouchableOpacity onPress={handleChartPress}>
              <View
                style={{
                  backgroundColor: COLORS.inputPlaceHolder,
                  paddingHorizontal: 8 * scaleH,
                  paddingVertical: 6 * scaleH,
                  borderRadius: 4 * scaleH,
                }}>
                <Text color="white" size={12}>
                  📊
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <ScrollView
        style={{flex: 1}}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.buttonColor]}
            tintColor={COLORS.buttonColor}
          />
        }>
        <View
          style={{
            paddingHorizontal: 16 * scaleH,
            paddingVertical: 12 * scaleH,
            borderBottomWidth: 1,
            borderBottomColor: COLORS.inputPlaceHolder,
          }}>
          {loading && !refreshing && !currencyDetail ? (
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: COLORS.darkerColor,
              }}>
              <ActivityIndicator size="large" color={COLORS.buttonColor} />
              <Text
                color={COLORS.textDescription}
                size={14}
                font="medium"
                marginTop={8 * scaleH}>
                Đang tải thông tin...
              </Text>
            </View>
          ) : (
            !!currencyDetail && (
              <>
                <View style={{marginBottom: 8 * scaleH}}>
                  <Text font="medium" size={14} color={COLORS.textDescription}>
                    {currencyDetail.type.charAt(0).toUpperCase() +
                      currencyDetail.type.slice(1)}
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 8 * scaleH,
                  }}>
                  <View>
                    <Text font="bold" size={18} color="white">
                      {formatNumber(currencyDetail.price)}
                    </Text>
                    <Text
                      font="medium"
                      size={12}
                      color={getChangeColor(
                        currencyDetail.change24hPercentage,
                      )}>
                      {formatPercentage(currencyDetail.change24hPercentage)}
                    </Text>
                  </View>

                  <View style={{alignItems: 'flex-end'}}>
                    <Text
                      font="medium"
                      size={10}
                      color={COLORS.textDescription}>
                      Funding rate / Countdown
                    </Text>
                    <Text font="bold" size={12} color="white">
                      {formatPercentage(currencyDetail.fundingRate * 100)} /{' '}
                      {currencyDetail.fundingCountdown}
                    </Text>
                  </View>
                </View>
              </>
            )
          )}
        </View>
        {/* Main Content */}
        <View style={{padding: 12 * scaleH, paddingHorizontal: 0}}>
          {/* Order Entry and Order Book Row */}
          <View
            style={{
              flexDirection: 'row',
              gap: 8 * scaleH,
              marginBottom: 12 * scaleH,
            }}>
            {/* Order Entry Panel */}
            <View
              style={{
                flex: 1,
                backgroundColor: COLORS.darkerColor,
                borderRadius: 8 * scaleH,
                padding: 12 * scaleH,
              }}>
              <Text
                font="bold"
                size={12}
                color="white"
                marginBottom={8 * scaleH}>
                Order Entry
              </Text>

              {/* Margin Mode and Leverage */}
              <View
                style={{
                  flexDirection: 'row',
                  gap: 4 * scaleH,
                  marginBottom: 8 * scaleH,
                }}>
                <TouchableOpacity
                  style={{
                    backgroundColor: COLORS.buttonColor,
                    paddingHorizontal: 6 * scaleH,
                    paddingVertical: 4 * scaleH,
                    borderRadius: 3 * scaleH,
                  }}>
                  <Text font="medium" size={10} color="white">
                    Cross
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{
                    backgroundColor: COLORS.buttonColor,
                    paddingHorizontal: 6 * scaleH,
                    paddingVertical: 4 * scaleH,
                    borderRadius: 3 * scaleH,
                  }}>
                  <Text font="medium" size={10} color="white">
                    100x
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{
                    backgroundColor: COLORS.inputPlaceHolder,
                    paddingHorizontal: 6 * scaleH,
                    paddingVertical: 4 * scaleH,
                    borderRadius: 3 * scaleH,
                  }}>
                  <Text font="medium" size={10} color="white">
                    S
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Order Type Tabs */}
              <View
                style={{
                  flexDirection: 'row',
                  gap: 4 * scaleH,
                  marginBottom: 8 * scaleH,
                }}>
                <TouchableOpacity
                  style={{
                    backgroundColor: COLORS.buttonColor,
                    paddingHorizontal: 8 * scaleH,
                    paddingVertical: 4 * scaleH,
                    borderRadius: 3 * scaleH,
                  }}>
                  <Text font="medium" size={10} color="white">
                    Open
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{
                    backgroundColor: COLORS.inputPlaceHolder,
                    paddingHorizontal: 8 * scaleH,
                    paddingVertical: 4 * scaleH,
                    borderRadius: 3 * scaleH,
                  }}>
                  <Text font="medium" size={10} color="white">
                    Close
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Order Type Selection */}
              <View
                style={{
                  backgroundColor: COLORS.inputPlaceHolder,
                  paddingHorizontal: 6 * scaleH,
                  paddingVertical: 4 * scaleH,
                  borderRadius: 3 * scaleH,
                  marginBottom: 8 * scaleH,
                }}>
                <Text font="medium" size={10} color="white">
                  • Market
                </Text>
              </View>

              {/* Price Input */}
              <View
                style={{
                  backgroundColor: COLORS.inputPlaceHolder,
                  paddingHorizontal: 6 * scaleH,
                  paddingVertical: 6 * scaleH,
                  borderRadius: 3 * scaleH,
                  marginBottom: 8 * scaleH,
                }}>
                <Text font="medium" size={10} color={COLORS.textDescription}>
                  Fill at market price
                </Text>
              </View>

              {/* Cost Input */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: COLORS.inputPlaceHolder,
                  paddingHorizontal: 6 * scaleH,
                  paddingVertical: 6 * scaleH,
                  borderRadius: 3 * scaleH,
                  marginBottom: 8 * scaleH,
                }}>
                <Text
                  font="medium"
                  size={10}
                  color={COLORS.textDescription}
                  style={{flex: 1}}>
                  Cost
                </Text>
                <View
                  style={{
                    backgroundColor: COLORS.buttonColor,
                    paddingHorizontal: 4 * scaleH,
                    paddingVertical: 2 * scaleH,
                    borderRadius: 2 * scaleH,
                  }}>
                  <Text font="medium" size={8} color="white">
                    USDT
                  </Text>
                </View>
              </View>

              {/* TP/SL Checkbox */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginBottom: 8 * scaleH,
                }}>
                <View
                  style={{
                    width: 10 * scaleH,
                    height: 10 * scaleH,
                    borderRadius: 2 * scaleH,
                    borderWidth: 1,
                    borderColor: COLORS.inputPlaceHolder,
                    backgroundColor: 'transparent',
                    marginRight: 4 * scaleH,
                  }}
                />
                <Text font="medium" size={10} color={COLORS.textDescription}>
                  TP/SL
                </Text>
              </View>

              {/* Available Balance */}
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 6 * scaleH,
                }}>
                <Text font="medium" size={10} color={COLORS.textDescription}>
                  Available
                </Text>
                <Text font="bold" size={10} color="white">
                  509.7418 USDT
                </Text>
              </View>

              {/* Max Open */}
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8 * scaleH,
                }}>
                <Text font="medium" size={10} color={COLORS.textDescription}>
                  Max open
                </Text>
                <Text font="bold" size={10} color="white">
                  509.6468 USDT
                </Text>
              </View>

              {/* Action Buttons */}
              <View
                style={{
                  gap: 6 * scaleH,
                }}>
                <TouchableOpacity
                  style={{
                    flex: 1,
                    backgroundColor: COLORS.textGreen,
                    paddingVertical: 8 * scaleH,
                    borderRadius: 4 * scaleH,
                    alignItems: 'center',
                  }}>
                  <Text font="bold" size={10} color="white">
                    Open long
                  </Text>
                  <Text font="medium" size={8} color="white">
                    0.00 USDT
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{
                    flex: 1,
                    backgroundColor: COLORS.warning,
                    paddingVertical: 8 * scaleH,
                    borderRadius: 4 * scaleH,
                    alignItems: 'center',
                  }}>
                  <Text font="bold" size={10} color="white">
                    Open short
                  </Text>
                  <Text font="medium" size={8} color="white">
                    0.00 USDT
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Order Book / Price Ladder */}
            <View
              style={{
                flex: 1,
                backgroundColor: COLORS.darkerColor,
                borderRadius: 8 * scaleH,
                padding: 12 * scaleH,
              }}>
              <Text
                font="bold"
                size={12}
                color="white"
                marginBottom={8 * scaleH}>
                Order Book
              </Text>

              {/* Price Ladder */}
              <View style={{gap: 2 * scaleH}}>
                {/* Sell Orders */}
                {[
                  {price: 120275.8, amount: 0.0, total: 0.0},
                  {price: 120275.7, amount: 0.0, total: 0.0},
                  {price: 120275.6, amount: 0.0, total: 0.0},
                ].map((order, index) => (
                  <View
                    key={`sell-${index}`}
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingVertical: 2 * scaleH,
                    }}>
                    <Text font="medium" size={8} color={COLORS.warning}>
                      {formatNumber(order.price)}
                    </Text>
                    <Text font="medium" size={8} color="white">
                      {formatNumber(order.amount)}
                    </Text>
                  </View>
                ))}

                {!!currencyDetail && (
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingVertical: 4 * scaleH,
                      borderTopWidth: 1,
                      borderBottomWidth: 1,
                      borderColor: COLORS.inputPlaceHolder,
                      marginVertical: 2 * scaleH,
                    }}>
                    <Text font="bold" size={10} color="white">
                      {formatNumber(currencyDetail.price)}
                    </Text>
                    <Text font="bold" size={10} color="white">
                      {formatNumber(currencyDetail.price)}
                    </Text>
                  </View>
                )}

                {!!currencyDetail &&
                  [
                    {price: 120275.3, amount: 0.0, total: 0.0},
                    {price: 120275.2, amount: 0.0, total: 0.0},
                    {price: 120275.1, amount: 0.0, total: 0.0},
                  ].map((order, index) => (
                    <View
                      key={`buy-${index}`}
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingVertical: 2 * scaleH,
                      }}>
                      <Text font="medium" size={8} color={COLORS.textGreen}>
                        {formatNumber(order.price)}
                      </Text>
                      <Text font="medium" size={8} color="white">
                        {formatNumber(order.amount)}
                      </Text>
                      <Text font="medium" size={8} color="white">
                        {formatNumber(order.total)}
                      </Text>
                    </View>
                  ))}
              </View>
            </View>
          </View>
          {/* Positions and Orders Section */}
          <View
            style={{
              borderRadius: 8 * scaleH,
              padding: 12 * scaleH,
              marginBottom: 12 * scaleH,
            }}>
            <Text
              font="bold"
              size={16}
              color="white"
              marginBottom={16 * scaleH}>
              Trading Activity
            </Text>

            {/* Tab Navigation */}
            <View
              style={{
                flexDirection: 'row',
                marginBottom: 16 * scaleH,
                gap: 8 * scaleH,
              }}>
              <TouchableOpacity
                onPress={() => setCurrentTab('positions')}
                style={{
                  flex: 1,
                  paddingVertical: 8 * scaleH,
                  paddingHorizontal: 12 * scaleH,
                  borderRadius: 6 * scaleH,
                  backgroundColor:
                    currentTab === 'positions'
                      ? COLORS.buttonColor
                      : 'transparent',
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
                    currentTab === 'positions'
                      ? 'white'
                      : COLORS.textDescription
                  }
                  center>
                  Positions ({filteredPositions.length})
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setCurrentTab('orders')}
                style={{
                  flex: 1,
                  paddingVertical: 8 * scaleH,
                  paddingHorizontal: 12 * scaleH,
                  borderRadius: 6 * scaleH,
                  backgroundColor:
                    currentTab === 'orders'
                      ? COLORS.buttonColor
                      : 'transparent',
                  borderWidth: 1,
                  borderColor:
                    currentTab === 'orders'
                      ? COLORS.buttonColor
                      : COLORS.inputPlaceHolder,
                }}>
                <Text
                  font="medium"
                  size={14}
                  color={
                    currentTab === 'orders' ? 'white' : COLORS.textDescription
                  }
                  center>
                  Orders ({filteredOrders.length})
                </Text>
              </TouchableOpacity>
            </View>

            {/* Content */}
            {currentTab === 'positions' ? (
              filteredPositions.length > 0 ? (
                <PositionsList
                  positions={filteredPositions}
                  loading={positionsLoading}
                  error={null}
                  onRefresh={loadPositions}
                  onCloseAll={handleCloseAll}
                />
              ) : (
                <View
                  style={{alignItems: 'center', paddingVertical: 20 * scaleH}}>
                  <Text color={COLORS.textDescription} size={14} font="medium">
                    Không có position nào cho {symbol}
                  </Text>
                </View>
              )
            ) : filteredOrders.length > 0 ? (
              <OrdersList
                orders={filteredOrders}
                loading={ordersLoading}
                error={null}
                onRefresh={loadOrders}
                onCancelAll={handleCancelAll}
              />
            ) : (
              <View
                style={{alignItems: 'center', paddingVertical: 20 * scaleH}}>
                <Text color={COLORS.textDescription} size={14} font="medium">
                  Không có order nào cho {symbol}
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </LayoutContainer>
  );
};

export default CurrencyDetailScreen;
