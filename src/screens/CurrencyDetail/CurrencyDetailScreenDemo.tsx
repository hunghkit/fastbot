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
import {scaleH, scaleW} from '../../utils/dimensions';
import {CurrencyDetail as CurrencyDetailType} from '../../store/ccxt/index';
import LayoutContainer from '../../components/Layout/LayoutContainer';

type CurrencyDetailScreenProps = {
  navigation: any;
  route: any;
};

// Mock data for demo
const mockCurrencyDetail: CurrencyDetailType = {
  symbol: 'BTCUSDT',
  type: 'perpetual',
  price: 120275.8,
  change24h: 1250.5,
  change24hPercentage: 1.05,
  volume24h: 28500000000,
  fundingRate: 0.0001,
  fundingCountdown: '03:35:17',
  high24h: 121500.0,
  low24h: 118900.0,
  openInterest: 1500000000,
  timestamp: Date.now(),
};

const CurrencyDetailScreenDemo: React.FC<CurrencyDetailScreenProps> = ({
  navigation,
  route,
}) => {
  const {symbol = 'BTCUSDT'} = route.params || {};
  const [currencyDetail, setCurrencyDetail] =
    useState<CurrencyDetailType | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [showDropdown, setShowDropdown] = useState<boolean>(false);

  const loadCurrencyDetail = () => {
    setLoading(true);
    setError(null);

    // Simulate API call
    setTimeout(() => {
      setCurrencyDetail({
        ...mockCurrencyDetail,
        symbol,
        timestamp: Date.now(),
      });
      setLoading(false);
    }, 1000);
  };

  useEffect(() => {
    loadCurrencyDetail();
  }, [symbol]);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    loadCurrencyDetail();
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

  if (loading && !refreshing) {
    return (
      <LayoutContainer>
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
      </LayoutContainer>
    );
  }

  if (error) {
    return (
      <LayoutContainer>
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: COLORS.darkerColor,
            padding: 20 * scaleH,
          }}>
          <Text color={COLORS.warning} size={16} font="medium">
            Lỗi: {error}
          </Text>
          <TouchableOpacity
            onPress={() => loadCurrencyDetail()}
            style={{
              marginTop: 12 * scaleH,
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
      </LayoutContainer>
    );
  }

  if (!currencyDetail) {
    return (
      <LayoutContainer>
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: COLORS.darkerColor,
          }}>
          <Text color={COLORS.textDescription} size={16} font="medium">
            Không có dữ liệu
          </Text>
        </View>
      </LayoutContainer>
    );
  }

  const rr = 2;
  const pnl = 0.5;
  const profitStep = 1;
  const currentPrice = 120275;

  return (
    <LayoutContainer style={{paddingHorizontal: 0, marginHorizontal: 0}}>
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
                {currencyDetail.symbol}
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

        {/* Price and Change */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8 * scaleH,
          }}>
          <View>
            <Text font="bold" size={16} color="white">
              {formatNumber(currencyDetail.price)}
            </Text>
            <Text
              font="medium"
              size={12}
              color={getChangeColor(currencyDetail.change24hPercentage)}>
              {formatPercentage(currencyDetail.change24hPercentage)}
            </Text>
          </View>

          <View style={{alignItems: 'flex-end'}}>
            <Text font="medium" size={12} color={COLORS.textDescription}>
              Funding rate / Countdown
            </Text>
            <Text font="bold" size={12} color="white">
              {formatPercentage(currencyDetail.fundingRate * 100)} /{' '}
              {currencyDetail.fundingCountdown}
            </Text>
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
        {/* Main Content */}
        <View style={{flexDirection: 'row', marginTop: 8 * scaleH}}>
          {/* Order Entry Panel */}
          <View
            style={{
              flex: 1,
              backgroundColor: COLORS.darkerColor,
              borderRadius: 12 * scaleH,
              padding: 16 * scaleH,
              marginRight: 8 * scaleW,
              marginBottom: 16 * scaleH,
            }}>
            {/* Margin Mode and Leverage */}
            <View
              style={{
                flexDirection: 'row',
                gap: 6 * scaleH,
                marginBottom: 12 * scaleH,
              }}>
              <TouchableOpacity
                style={{
                  backgroundColor: COLORS.buttonColor,
                  paddingHorizontal: 8 * scaleH,
                  paddingVertical: 6 * scaleH,
                  borderRadius: 4 * scaleH,
                }}>
                <Text font="medium" size={12} color="white">
                  Cross
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  backgroundColor: COLORS.buttonColor,
                  paddingHorizontal: 8 * scaleH,
                  paddingVertical: 6 * scaleH,
                  borderRadius: 4 * scaleH,
                }}>
                <Text font="medium" size={12} color="white">
                  100x
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  backgroundColor: COLORS.inputPlaceHolder,
                  paddingHorizontal: 8 * scaleH,
                  paddingVertical: 6 * scaleH,
                  borderRadius: 4 * scaleH,
                }}>
                <Text font="medium" size={12} color="white">
                  S
                </Text>
              </TouchableOpacity>
            </View>

            {/* Order Type Tabs */}
            <View
              style={{
                flexDirection: 'row',
                gap: 8 * scaleH,
                marginBottom: 16 * scaleH,
              }}>
              <TouchableOpacity
                style={{
                  backgroundColor: COLORS.buttonColor,
                  paddingHorizontal: 16 * scaleH,
                  paddingVertical: 8 * scaleH,
                  borderRadius: 6 * scaleH,
                }}>
                <Text font="medium" size={14} color="white">
                  Open
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  backgroundColor: COLORS.inputPlaceHolder,
                  paddingHorizontal: 16 * scaleH,
                  paddingVertical: 8 * scaleH,
                  borderRadius: 6 * scaleH,
                }}>
                <Text font="medium" size={14} color="white">
                  Close
                </Text>
              </TouchableOpacity>
            </View>

            {/* Order Type Selection */}
            <View
              style={{
                backgroundColor: COLORS.inputPlaceHolder,
                paddingHorizontal: 12 * scaleH,
                paddingVertical: 8 * scaleH,
                borderRadius: 6 * scaleH,
                marginBottom: 16 * scaleH,
              }}>
              <Text font="medium" size={14} color="white">
                • Market
              </Text>
            </View>

            {/* Price Input */}
            <View
              style={{
                backgroundColor: COLORS.inputPlaceHolder,
                paddingHorizontal: 12 * scaleH,
                paddingVertical: 12 * scaleH,
                borderRadius: 6 * scaleH,
                marginBottom: 16 * scaleH,
              }}>
              <Text font="medium" size={14} color={COLORS.textDescription}>
                Fill at market price
              </Text>
            </View>

            {/* Cost Input */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: COLORS.inputPlaceHolder,
                paddingHorizontal: 12 * scaleH,
                paddingVertical: 12 * scaleH,
                borderRadius: 6 * scaleH,
                marginBottom: 16 * scaleH,
              }}>
              <Text
                font="medium"
                size={14}
                color={COLORS.textDescription}
                style={{flex: 1}}>
                Cost
              </Text>
              <View
                style={{
                  backgroundColor: COLORS.buttonColor,
                  paddingHorizontal: 8 * scaleH,
                  paddingVertical: 4 * scaleH,
                  borderRadius: 4 * scaleH,
                }}>
                <Text font="medium" size={12} color="white">
                  USDT
                </Text>
              </View>
            </View>

            {/* TP/SL Checkbox */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 16 * scaleH,
              }}>
              <View
                style={{
                  width: 16 * scaleH,
                  height: 16 * scaleH,
                  borderRadius: 3 * scaleH,
                  borderWidth: 1,
                  borderColor: COLORS.inputPlaceHolder,
                  backgroundColor: 'transparent',
                  marginRight: 8 * scaleH,
                }}
              />
              <Text font="medium" size={14} color={COLORS.textDescription}>
                TP/SL
              </Text>
            </View>
            {/* Action Buttons */}
            <View
              style={{
                gap: 8 * scaleH,
              }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: COLORS.textGreen,
                  paddingVertical: 8 * scaleH,
                  borderRadius: 8 * scaleH,
                  alignItems: 'center',
                }}>
                <Text font="bold" size={14} color="white">
                  Open long
                </Text>
                <Text font="medium" size={12} color="white">
                  0.00 USDT
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: COLORS.warning,
                  paddingVertical: 8 * scaleH,
                  borderRadius: 8 * scaleH,
                  alignItems: 'center',
                }}>
                <Text font="bold" size={14} color="white">
                  Open short
                </Text>
                <Text font="medium" size={12} color="white">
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
              borderRadius: 12 * scaleH,
              padding: 16 * scaleH,
              marginBottom: 16 * scaleH,
            }}>
            <Text
              font="bold"
              size={18}
              color="white"
              marginBottom={16 * scaleH}>
              Take Profit
            </Text>
            {/* Available Balance */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16 * scaleH,
              }}>
              <Text font="medium" size={12} color={COLORS.textDescription}>
                Available
              </Text>
              <Text font="bold" size={12} color="white">
                509.7418
              </Text>
            </View>
            {/* Max Open */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16 * scaleH,
              }}>
              <Text font="medium" size={12} color={COLORS.textDescription}>
                Max open
              </Text>
              <Text font="bold" size={12} color="white">
                509.6468
              </Text>
            </View>
            {/* Price Ladder */}
            <View style={{gap: 4 * scaleH}}>
              {/* Sell Orders */}
              <View style={{flexDirection: 'column-reverse'}}>
                {[
                  {price: 120275.8, amount: 0.0},
                  {price: 120275.7, amount: 0.0},
                  {price: 120275.6, amount: 0.0},
                  {price: 120275.5, amount: 0.0},
                  {price: 120275.4, amount: 0.0},
                ].map((order, index) => (
                  <View
                    key={`sell-${index}`}
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingVertical: 4 * scaleH,
                    }}>
                    <Text font="medium" size={12} color="white">
                      TP {index + 1}
                    </Text>
                    <Text font="medium" size={12} color={COLORS.textGreen}>
                      {formatNumber(
                        currentPrice * (1 + ((index + 1) * profitStep) / 100),
                      )}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Current Price */}
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingVertical: 8 * scaleH,
                  borderTopWidth: 1,
                  borderBottomWidth: 1,
                  borderColor: COLORS.inputPlaceHolder,
                  marginVertical: 4 * scaleH,
                }}>
                <Text font="bold" size={14} color="white">
                  R:R = 1:2
                </Text>
                <Text font="bold" size={14} color="white">
                  Price
                </Text>
              </View>

              {/* Buy Orders */}
              {[
                {price: 120275.3, amount: 0.0},
                {price: 120275.2, amount: 0.0},
                {price: 120275.1, amount: 0.0},
                {price: 120275.0, amount: 0.0},
                {price: 120274.9, amount: 0.0},
              ].map((order, index) => (
                <View
                  key={`buy-${index}`}
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingVertical: 4 * scaleH,
                  }}>
                  <Text font="medium" size={12} color="white">
                    TP {index + 1}
                  </Text>
                  <Text font="medium" size={12} color={COLORS.warning}>
                    {formatNumber(
                      currentPrice * (1 - ((index + 1) * profitStep) / 100),
                    )}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </LayoutContainer>
  );
};

export default CurrencyDetailScreenDemo;
