import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import React, {useState, useEffect, useMemo} from 'react';
import Text from '../../components/Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import {
  useCCXTCurrencyDetail,
  useCCXTPositions,
  useCCXTOrders,
  useCCXTOrderSubmission,
  useCCXTBalance,
} from '../../store/ccxt/hooks';
import {
  useRiskManagement,
  useOrderSettings,
  useStrategySettings,
} from '../../store/botSettings/hooks';
import {
  formatPrice,
  formatPercentage,
  formatNumber,
} from '../../utils/formatters';
import LayoutContainer from '../../components/Layout/LayoutContainer';
import PositionsList from '../Dashboard/components/PositionsList';
import OrdersList from '../Dashboard/components/OrdersList';
import {Icon} from '../../components/Icon';
import {SliderControl} from '../../components/SettingsComponents';

type CurrencyDetailScreenProps = {
  navigation: any;
  route: any;
};

const CurrencyDetailScreen: React.FC<CurrencyDetailScreenProps> = ({
  navigation,
  route,
}) => {
  const {symbol = 'BTCUSDT', ticker} = route.params || {};
  const {currencyDetail, loading, loadCurrencyDetail} = useCCXTCurrencyDetail();
  const {
    positions,
    loading: positionsLoading,
    loadPositions,
  } = useCCXTPositions();
  const {orders, loading: ordersLoading, loadOrders} = useCCXTOrders();
  const {
    orderSubmissionLoading,
    orderSubmissionError,
    submitOrder,
    clearOrderSubmission,
  } = useCCXTOrderSubmission();

  // Balance hook
  const {
    balance,
    loading: balanceLoading,
    error: balanceError,
    loadBalance,
    clearBalance: clearBalanceData,
  } = useCCXTBalance();

  // Bot Settings hooks
  const riskManagement = useRiskManagement();
  const orderSettings = useOrderSettings();
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [showDropdown, setShowDropdown] = useState<boolean>(false);
  const [currentTab, setCurrentTab] = useState<'positions' | 'orders'>(
    'positions',
  );
  const [orderType, setOrderType] = useState<'market' | 'limit'>(
    orderSettings.orderType.toLowerCase() as 'market' | 'limit',
  );

  // Order form state
  const [orderForm, setOrderForm] = useState<{
    price: string;
    amount: string;
    takeProfitCount: number;
    stopLossPrice: string;
    riskPerTrade: number;
    marginMode: string;
    leverage: number;
  }>({
    price: ticker?.price?.toString(),
    amount: '',
    takeProfitCount: orderSettings.takeProfitCount,
    stopLossPrice: '',
    riskPerTrade: riskManagement.riskPerTrade,
    marginMode: orderSettings.volumeMode === 'Fixed' ? 'isolated' : 'cross',
    leverage: orderSettings.leverage,
  });

  // Calculate single SL price based on risk management
  const calculateSLPrice = () => {
    if (!currencyDetail) return {slLong: 0, slShort: 0};

    // Use risk per trade percentage for SL calculation
    const slRatio = orderForm.riskPerTrade || 3;

    return {
      slLong: parseFloat(orderForm.price || '0') * (1 - slRatio / 100),
      slShort: parseFloat(orderForm.price || '0') * (1 + slRatio / 100),
    };
  };

  const slPrice = calculateSLPrice();

  const currentPrice = useMemo(
    () => currencyDetail?.price,
    [currencyDetail?.price],
  );

  useEffect(() => {
    setOrderForm(prev => ({
      ...prev,
      price: currentPrice?.toString() || '',
    }));
  }, [currentPrice]);

  // Sync BotSettings with order form
  useEffect(() => {
    setOrderForm(prev => ({
      ...prev,
      marginMode: orderSettings.volumeMode === 'Fixed' ? 'isolated' : 'cross',
      leverage: orderSettings.leverage,
    }));
    setOrderType(orderSettings.orderType.toLowerCase() as 'market' | 'limit');
  }, [
    orderSettings.volumeMode,
    orderSettings.leverage,
    orderSettings.orderType,
  ]);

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

  const getChangeColor = (change: number) => {
    return change >= 0 ? COLORS.textGreen : COLORS.warning;
  };

  // Calculate TP/SL levels based on BotSettings
  // Calculate TP levels based on takeProfitCount and riskRewardRatio
  const calculateTPLevels = () => {
    if (!currencyDetail) return [];

    const levels = [];
    const riskRewardRatio = riskManagement.riskRewardRatio;
    const takeProfitCount = orderForm.takeProfitCount || 4;

    // Generate TP levels based on takeProfitCount
    for (let i = 1; i <= takeProfitCount; i++) {
      const ratio = i * riskRewardRatio; // Increment by 1R each level
      const percent = (100 / takeProfitCount) * i; // Distribute percentage evenly

      levels.push({
        id: i.toString(),
        percent: Math.round(percent),
        ratio: ratio,
        level: i,
        tpLong: currencyDetail.price * (1 + ratio / 100),
        tpShort: currencyDetail.price * (1 - ratio / 100),
      });
    }

    return levels;
  };

  const tpLevels = calculateTPLevels();

  // Calculate available balance from Redux store
  const calculateAvailableBalance = () => {
    // Get USDT balance from Redux store
    const usdtBalance = balance?.USDT || {free: 0, used: 0, total: 0};

    if (orderSettings.volumeMode === 'Fixed') {
      return {
        total: usdtBalance.total,
        available: usdtBalance.free,
        used: usdtBalance.used,
        allocated: orderSettings.fixedVolume,
        remaining: usdtBalance.free - orderSettings.fixedVolume,
      };
    } else if (orderSettings.volumeMode === '% Balance') {
      const allocatedAmount =
        (usdtBalance.total * orderSettings.percentAllocation) / 100;
      return {
        total: usdtBalance.total,
        available: usdtBalance.free,
        used: usdtBalance.used,
        allocated: allocatedAmount,
        remaining: usdtBalance.free - allocatedAmount,
      };
    }

    return {
      total: usdtBalance.total,
      available: usdtBalance.free,
      used: usdtBalance.used,
      allocated: 0,
      remaining: usdtBalance.free,
    };
  };

  const balanceInfo = calculateAvailableBalance();

  const handleChartPress = () => {
    Alert.alert('Chart', `Mở chart cho ${symbol}`, [{text: 'OK'}]);
  };

  const handleApplyBotSettings = () => {
    Alert.alert(
      'Apply Bot Settings',
      `Order Type: ${orderSettings.orderType}\nVolume Mode: ${
        orderSettings.volumeMode
      }\nLeverage: ${orderSettings.leverage}x\nRisk Per Trade: ${
        riskManagement.riskPerTrade
      }%\nRisk Reward Ratio: ${
        riskManagement.riskRewardRatio
      }:1\n\nBalance Info:\nAvailable: ${balanceInfo.available.toFixed(
        4,
      )} USDT\nTotal: ${balanceInfo.total.toFixed(4)} USDT${
        balanceInfo.used > 0
          ? `\nUsed: ${balanceInfo.used.toFixed(4)} USDT`
          : ''
      }`,
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Apply',
          onPress: () => {
            // Settings are already applied via useEffect
            Alert.alert('Success', 'Bot settings applied successfully!');
          },
        },
      ],
    );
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

  // Order form handlers
  const updateOrderForm = (field: string, value: string | number) => {
    setOrderForm(prev => ({...prev, [field]: value}));
  };

  const handleSubmitOrder = async (side: 'buy' | 'sell' | 'long' | 'short') => {
    try {
      // Validation
      if (!orderForm.amount || parseFloat(orderForm.amount) <= 0) {
        Alert.alert('Lỗi', 'Vui lòng nhập số lượng hợp lệ');
        return;
      }

      if (
        orderType === 'limit' &&
        (!orderForm.price || parseFloat(orderForm.price) <= 0)
      ) {
        Alert.alert('Lỗi', 'Vui lòng nhập giá limit hợp lệ');
        return;
      }

      const tpLevels = calculateTPLevels();
      const slPrice = calculateSLPrice();
      for (const tpLevel of tpLevels) {
        const orderParams = {
          symbol,
          type: orderType,
          side,
          amount: parseFloat(orderForm.amount),
          price: parseFloat(orderForm.price) || currencyDetail?.price,
          takeProfitPrice: ['buy', 'long'].includes(side)
            ? tpLevel.tpLong
            : tpLevel.tpShort,
          stopLossPrice: ['buy', 'long'].includes(side)
            ? slPrice.slLong
            : slPrice.slShort,
          leverage: orderForm.leverage,
        };

        await submitOrder(orderParams);
      }

      setOrderForm({
        price: currencyDetail?.price.toString() || '',
        amount: orderSettings.fixedVolume.toString(),
        marginMode: 'cross',
        riskPerTrade: orderForm.riskPerTrade,
        stopLossPrice: slPrice.slLong.toString(),
        leverage: orderSettings.leverage,
        takeProfitCount: orderSettings.takeProfitCount,
      });
    } catch (error) {
      console.error('Error submitting order:', error);
      Alert.alert('Lỗi', 'Không thể submit order. Vui lòng thử lại.');
    }
  };

  // Set current market price when switching to limit order
  // Apply risk management settings to order form
  useEffect(() => {
    if (currencyDetail && orderForm.amount) {
      const amount = parseFloat(orderForm.amount);
      if (amount > 0) {
        // Calculate stop loss based on risk per trade
        const stopLossPrice = calculateSLPrice();

        setOrderForm(prev => ({
          ...prev,
          stopLossPrice: stopLossPrice.slLong.toString(),
        }));
      }
    }
  }, [
    currencyDetail,
    orderForm.amount,
    riskManagement.riskPerTrade,
    riskManagement.riskRewardRatio,
    orderType,
  ]);

  // Apply volume settings from BotSettings
  useEffect(() => {
    if (currencyDetail) {
      let calculatedAmount = '';

      if (orderSettings.volumeMode === 'Fixed') {
        calculatedAmount = orderSettings.fixedVolume.toString();
      } else if (orderSettings.volumeMode === '% Balance') {
        // Assume balance is 1000 USDT for demo
        const balance = 1000;
        calculatedAmount = (
          (balance * orderSettings.percentAllocation) /
          100
        ).toString();
      }

      if (calculatedAmount && calculatedAmount !== orderForm.amount) {
        setOrderForm(prev => ({
          ...prev,
          amount: calculatedAmount,
        }));
      }
    }
  }, [
    currencyDetail,
    orderSettings.volumeMode,
    orderSettings.fixedVolume,
    orderSettings.percentAllocation,
  ]);

  useEffect(() => {
    if (orderType === 'limit' && currencyDetail && !orderForm.price) {
      updateOrderForm('price', currencyDetail.price.toString());
    }
  }, [orderType, currencyDetail]);

  // Handle order submission error
  useEffect(() => {
    if (orderSubmissionError) {
      Alert.alert('Lỗi Submit Order', orderSubmissionError, [
        {
          text: 'OK',
          onPress: () => clearOrderSubmission(),
        },
      ]);
    }
  }, [orderSubmissionError]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{flex: 1}}>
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
                <Icon name="arrow-left" size={18} color={COLORS.text} />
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
                  {symbol}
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
                  <Icon name="bar-chart-3" size={12} color="white" />
                </View>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleApplyBotSettings}>
                <View
                  style={{
                    backgroundColor: COLORS.buttonColor,
                    paddingHorizontal: 8 * scaleH,
                    paddingVertical: 6 * scaleH,
                    borderRadius: 4 * scaleH,
                  }}>
                  <Icon name="settings" size={12} color="white" />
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
                        <Text
                          font="bold"
                          size={12}
                          color={getChangeColor(
                            currencyDetail.change24hPercentage,
                          )}>
                          {'  '}
                          {formatPercentage(currencyDetail.change24hPercentage)}
                        </Text>
                      </Text>

                      {/* Bot Settings Info */}
                      <View
                        style={{
                          marginTop: 4,
                          borderRadius: 4 * scaleH,
                        }}>
                        <Text
                          font="medium"
                          size={10}
                          color={COLORS.textDescription}>
                          {orderSettings.volumeMode} | {orderSettings.leverage}x
                        </Text>
                        <Text
                          font="medium"
                          size={10}
                          color={COLORS.textDescription}>
                          Risk: {orderForm.riskPerTrade?.toFixed(2)}% | R:R 1:
                          {orderForm.riskPerTrade}
                        </Text>
                      </View>
                    </View>

                    <View style={{alignItems: 'flex-end'}}>
                      <Text
                        font="medium"
                        size={12}
                        color={COLORS.textDescription}>
                        Available
                      </Text>
                      <Text font="bold" size={12} color="white">
                        {balanceInfo.available.toFixed(4)} USDT
                      </Text>
                      <Text
                        font="regular"
                        size={10}
                        color={COLORS.textDescription}>
                        Total: {balanceInfo.total.toFixed(4)} USDT
                      </Text>
                      {balanceInfo.used > 0 && (
                        <Text font="regular" size={10} color={COLORS.warning}>
                          Used: {balanceInfo.used.toFixed(4)} USDT
                        </Text>
                      )}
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
                      {orderForm.marginMode === 'cross' ? 'Cross' : 'Isolated'}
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
                      {orderForm.leverage}x
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{
                      backgroundColor: COLORS.inputPlaceHolder,
                      paddingHorizontal: 6 * scaleH,
                      paddingVertical: 4 * scaleH,
                      borderRadius: 3 * scaleH,
                    }}>
                    <Text font="medium" size={12} color="white">
                      S
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Order Type Selection */}
                <View
                  style={{
                    flexDirection: 'row',
                    gap: 4 * scaleH,
                    marginBottom: 8 * scaleH,
                  }}>
                  <TouchableOpacity
                    onPress={() => setOrderType('market')}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor:
                        orderType === 'market'
                          ? COLORS.buttonColor
                          : COLORS.inputPlaceHolder,
                      paddingHorizontal: 6 * scaleH,
                      paddingVertical: 4 * scaleH,
                      borderRadius: 3 * scaleH,
                    }}>
                    <Text font="medium" size={12} color="white">
                      {orderType === 'market' ? '• ' : ''}Market
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setOrderType('limit')}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor:
                        orderType === 'limit'
                          ? COLORS.buttonColor
                          : COLORS.inputPlaceHolder,
                      paddingHorizontal: 6 * scaleH,
                      paddingVertical: 4 * scaleH,
                      borderRadius: 3 * scaleH,
                    }}>
                    <Text font="medium" size={10} color="white">
                      {orderType === 'limit' ? '• ' : ''}Limit
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Price Input */}
                {orderType === 'limit' && (
                  <View
                    style={{
                      backgroundColor: COLORS.inputPlaceHolder,
                      paddingHorizontal: 6 * scaleH,
                      paddingVertical: 6 * scaleH,
                      borderRadius: 3 * scaleH,
                      marginBottom: 8 * scaleH,
                    }}>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        marginBottom: 4 * scaleH,
                      }}>
                      <Icon
                        name="dollar-sign"
                        size={10}
                        color={COLORS.textDescription}
                      />
                      <Text
                        font="medium"
                        size={10}
                        color={COLORS.textDescription}
                        style={{marginLeft: 4 * scaleH}}>
                        Giá Limit
                      </Text>
                    </View>
                    <TextInput
                      style={{
                        color: 'white',
                        fontSize: 12,
                        fontFamily: 'System',
                      }}
                      placeholder="Nhập giá..."
                      placeholderTextColor={COLORS.textDescription}
                      value={orderForm.price}
                      onChangeText={text => updateOrderForm('price', text)}
                      keyboardType="numeric"
                    />
                  </View>
                )}

                {/* Amount Input */}
                <View
                  style={{
                    backgroundColor: COLORS.inputPlaceHolder,
                    paddingHorizontal: 6 * scaleH,
                    paddingVertical: 6 * scaleH,
                    borderRadius: 3 * scaleH,
                    marginBottom: 8 * scaleH,
                  }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginBottom: 4 * scaleH,
                    }}>
                    <Icon
                      name="coins"
                      size={10}
                      color={COLORS.textDescription}
                    />
                    <Text
                      font="medium"
                      size={10}
                      color={COLORS.textDescription}
                      style={{marginLeft: 4 * scaleH}}>
                      Số lượng
                    </Text>
                  </View>
                  <TextInput
                    style={{
                      color: 'white',
                      fontSize: 12,
                      fontFamily: 'System',
                    }}
                    placeholder="Nhập giá trị USDT"
                    placeholderTextColor={COLORS.textDescription}
                    value={orderForm.amount}
                    onChangeText={text => updateOrderForm('amount', text)}
                    keyboardType="numeric"
                  />
                </View>
                {/* Stop Loss Input */}
                <View
                  style={{
                    backgroundColor: COLORS.inputPlaceHolder,
                    paddingHorizontal: 6 * scaleH,
                    paddingVertical: 6 * scaleH,
                    borderRadius: 3 * scaleH,
                    marginBottom: 8 * scaleH,
                  }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginBottom: 4 * scaleH,
                    }}>
                    <Icon
                      name="shield"
                      size={10}
                      color={COLORS.textDescription}
                    />
                    <Text
                      font="medium"
                      size={10}
                      color={COLORS.textDescription}
                      style={{marginLeft: 4 * scaleH}}>
                      Stop Loss: R:R=1:{tpLevels.length}
                    </Text>
                  </View>
                  <TextInput
                    style={{
                      color: 'white',
                      fontSize: 12,
                      fontFamily: 'System',
                    }}
                    placeholder="Nhập giá trị USDT"
                    placeholderTextColor={COLORS.textDescription}
                    value={orderForm.stopLossPrice}
                    onChangeText={text =>
                      updateOrderForm('stopLossPrice', text)
                    }
                    keyboardType="numeric"
                  />
                </View>

                <View
                  style={{
                    backgroundColor: COLORS.inputPlaceHolder,
                    paddingHorizontal: 6 * scaleH,
                    paddingVertical: 6 * scaleH,
                    borderRadius: 3 * scaleH,
                    marginBottom: 8 * scaleH,
                  }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginBottom: 4 * scaleH,
                    }}>
                    <Icon
                      name="shield"
                      size={10}
                      color={COLORS.textDescription}
                    />
                    <Text
                      font="medium"
                      size={10}
                      color={COLORS.textDescription}
                      style={{marginLeft: 4 * scaleH}}>
                      Risk Per Trade: 1R = {orderForm.riskPerTrade}
                    </Text>
                  </View>
                  <SliderControl
                    value={parseFloat(orderForm.riskPerTrade || '0')}
                    onValueChange={text =>
                      updateOrderForm('riskPerTrade', text)
                    }
                    minimumValue={1}
                    maximumValue={10}
                    step={1}
                    suffix="%"
                  />
                </View>
                {/* Action Buttons */}
                <View
                  style={{
                    gap: 8 * scaleH,
                  }}>
                  <TouchableOpacity
                    onPress={() => handleSubmitOrder('long')}
                    disabled={orderSubmissionLoading}
                    style={{
                      flex: 1,
                      backgroundColor: orderSubmissionLoading
                        ? COLORS.inputPlaceHolder
                        : COLORS.textGreen,
                      paddingVertical: 8 * scaleH,
                      borderRadius: 4 * scaleH,
                      alignItems: 'center',
                      opacity: orderSubmissionLoading ? 0.6 : 1,
                    }}>
                    {orderSubmissionLoading ? (
                      <ActivityIndicator size="small" color="white" />
                    ) : (
                      <>
                        <Text font="bold" size={12} color="white">
                          Mở Long
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleSubmitOrder('short')}
                    disabled={orderSubmissionLoading}
                    style={{
                      flex: 1,
                      backgroundColor: orderSubmissionLoading
                        ? COLORS.inputPlaceHolder
                        : COLORS.warning,
                      paddingVertical: 8 * scaleH,
                      borderRadius: 4 * scaleH,
                      alignItems: 'center',
                      opacity: orderSubmissionLoading ? 0.6 : 1,
                    }}>
                    {orderSubmissionLoading ? (
                      <ActivityIndicator size="small" color="white" />
                    ) : (
                      <>
                        <Text font="bold" size={12} color="white">
                          Mở Short
                        </Text>
                      </>
                    )}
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
                  TP/SL
                </Text>

                {/* Take Profit Levels */}
                <View style={{gap: 2 * scaleH}}>
                  {/* All TP Levels - Over price is TP long, under price is TP short */}
                  <View style={{flexDirection: 'column-reverse'}}>
                    {tpLevels.map(level => (
                      <View key={`tp-${level.id}`}>
                        {/* TP Long (Over price) */}
                        <View
                          style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            paddingVertical: 3 * scaleH,
                            paddingHorizontal: 4 * scaleH,
                            borderRadius: 3 * scaleH,
                            marginBottom: 2 * scaleH,
                          }}>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                            }}>
                            <Text font="medium" size={12} color={COLORS.text}>
                              TP {level.level}
                            </Text>
                            <Text
                              font="regular"
                              size={9}
                              color={COLORS.textDescription}
                              style={{marginLeft: 4 * scaleH}}>
                              {level.percent}%
                            </Text>
                          </View>
                          <Text font="medium" size={12} color={COLORS.text}>
                            {formatPrice(level.tpLong)}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingVertical: 4 * scaleH,
                      paddingHorizontal: 4 * scaleH,
                      borderRadius: 3 * scaleH,
                      marginBottom: 2 * scaleH,
                    }}>
                    <View style={{flexDirection: 'row', alignItems: 'center'}}>
                      <Text font="bold" size={11} color={COLORS.warning}>
                        SL Long
                      </Text>
                      <Text
                        font="regular"
                        size={9}
                        color={COLORS.textDescription}
                        style={{marginLeft: 4 * scaleH}}>
                        {orderForm.riskPerTrade?.toFixed(2)}%
                      </Text>
                    </View>
                    <Text font="bold" size={12} color={COLORS.warning}>
                      {formatPrice(slPrice.slLong)}
                    </Text>
                  </View>
                  {/* Current Price */}
                  {currencyDetail && (
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingVertical: 6 * scaleH,
                        borderTopWidth: 1,
                        borderBottomWidth: 1,
                        borderColor: COLORS.inputPlaceHolder,
                        marginVertical: 4 * scaleH,
                      }}>
                      <Text font="bold" size={12} color="white">
                        Entry price:
                      </Text>
                      <Text font="bold" size={12} color="white">
                        {formatPrice(parseFloat(orderForm.price || '0'))}
                      </Text>
                    </View>
                  )}

                  {/* Single Stop Loss */}
                  <View>
                    {/* SL Long (Under price) */}
                    {/* SL Short (Over price) */}
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingVertical: 4 * scaleH,
                        paddingHorizontal: 4 * scaleH,
                        borderRadius: 3 * scaleH,
                        marginBottom: 2 * scaleH,
                      }}>
                      <View
                        style={{flexDirection: 'row', alignItems: 'center'}}>
                        <Text font="bold" size={11} color={COLORS.warning}>
                          SL Short
                        </Text>
                        <Text
                          font="regular"
                          size={9}
                          color={COLORS.textDescription}
                          style={{marginLeft: 4 * scaleH}}>
                          {orderForm.riskPerTrade?.toFixed(2)}%
                        </Text>
                      </View>
                      <Text font="bold" size={12} color={COLORS.warning}>
                        {formatPrice(slPrice.slShort)}
                      </Text>
                    </View>

                    {tpLevels.map(level => (
                      <View key={`tp-${level.id}`}>
                        <View
                          style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            paddingVertical: 3 * scaleH,
                            paddingHorizontal: 4 * scaleH,
                            borderRadius: 3 * scaleH,
                            marginBottom: 2 * scaleH,
                          }}>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                            }}>
                            <Text font="medium" size={12} color={COLORS.text}>
                              TP {level.level}
                            </Text>
                            <Text
                              font="regular"
                              size={9}
                              color={COLORS.textDescription}
                              style={{marginLeft: 4 * scaleH}}>
                              {level.percent}%
                            </Text>
                          </View>
                          <Text font="medium" size={12} color={COLORS.text}>
                            {formatPrice(level.tpShort)}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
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
                    style={{
                      alignItems: 'center',
                      paddingVertical: 20 * scaleH,
                    }}>
                    <Text
                      color={COLORS.textDescription}
                      size={14}
                      font="medium">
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
    </KeyboardAvoidingView>
  );
};

export default CurrencyDetailScreen;
