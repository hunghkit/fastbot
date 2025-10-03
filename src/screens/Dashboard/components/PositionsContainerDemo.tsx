import {
  View,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import React, {useState, useEffect} from 'react';
import Text from '../../../components/Text/Text';
import {COLORS} from '../../../constants/theme';
import {scaleH} from '../../../utils/dimensions';
import Reload from '../../../components/svg/Reload';
import {Position, Order} from '../../../store/ccxt/index';

type PositionsProps = {
  refresh?: boolean;
};

// Mock data for demo
const mockPositions: Position[] = [
  {
    id: 'btcusdt_short',
    symbol: 'BTCUSDT',
    side: 'short',
    size: 0.0605,
    notional: 7280.5,
    marginMode: 'cross',
    leverage: 100,
    unrealizedPnl: -96.59,
    unrealizedPnlPercentage: -132.74,
    entryPrice: 118680.3,
    markPrice: 120277.2,
    liquidationPrice: 129309.2,
    margin: 72.7678,
    marginRatio: 5.75,
    timestamp: Date.now(),
    contracts: 19,
    contractSize: 0.001,
    initialMargin: 72.7678,
    maintenanceMargin: 4.18,
  },
];

const mockOrders: Order[] = [
  {
    id: 'order_1',
    symbol: 'BTCUSDT',
    type: 'stop',
    side: 'sell',
    amount: 0.0041,
    price: undefined,
    triggerPrice: 125784.8,
    executePrice: 'Market price',
    status: 'open',
    filled: 0,
    remaining: 0.0041,
    cost: 0,
    marginMode: 'cross',
    leverage: 100,
    reduceOnly: true,
    triggerType: 'Market price',
    timestamp: Date.now() - 3600000, // 1 hour ago
    datetime: '2025-10-03 16:01:32',
  },
  {
    id: 'order_2',
    symbol: 'BTCUSDT',
    type: 'stop',
    side: 'sell',
    amount: 0.0041,
    price: undefined,
    triggerPrice: 119517.2,
    executePrice: 'Market price',
    status: 'open',
    filled: 0,
    remaining: 0.0041,
    cost: 0,
    marginMode: 'cross',
    leverage: 100,
    reduceOnly: true,
    triggerType: 'Market price',
    timestamp: Date.now() - 3600000, // 1 hour ago
    datetime: '2025-10-03 16:01:32',
  },
  {
    id: 'order_3',
    symbol: 'BTCUSDT',
    type: 'stop',
    side: 'sell',
    amount: 0.0041,
    price: undefined,
    triggerPrice: 125784.8,
    executePrice: 'Market price',
    status: 'open',
    filled: 0,
    remaining: 0.0041,
    cost: 0,
    marginMode: 'cross',
    leverage: 100,
    reduceOnly: true,
    triggerType: 'Market price',
    timestamp: Date.now() - 7200000, // 2 hours ago
    datetime: '2025-10-03 02:05:54',
  },
];

const PositionsContainerDemo: React.FC<PositionsProps> = ({refresh}) => {
  const [currentTab, setCurrentTab] = useState<
    'positions' | 'orders' | 'copy' | 'bots' | 'assets'
  >('positions');
  const [showCurrent, setShowCurrent] = useState<boolean>(true);
  const [positions, setPositions] = useState<Position[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [ordersLoading, setOrdersLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const loadPositions = () => {
    setLoading(true);
    setError(null);

    // Simulate API call
    setTimeout(() => {
      setPositions(mockPositions);
      setLoading(false);
    }, 1000);
  };

  const loadOrders = () => {
    setOrdersLoading(true);
    setOrdersError(null);

    // Simulate API call
    setTimeout(() => {
      setOrders(mockOrders);
      setOrdersLoading(false);
    }, 1000);
  };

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
            console.log('Close all positions');
          },
        },
      ],
    );
  };

  const handleCancelAll = () => {
    Alert.alert(
      'Hủy tất cả',
      'Bạn có chắc chắn muốn hủy tất cả các orders?',
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Hủy tất cả',
          style: 'destructive',
          onPress: () => {
            console.log('Cancel all orders');
          },
        },
      ],
    );
  };

  const handleModifyOrder = (order: Order) => {
    Alert.alert(
      'Chỉnh sửa Order',
      `Chỉnh sửa order ${order.symbol}`,
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Chỉnh sửa',
          onPress: () => {
            console.log('Modify order', order.id);
          },
        },
      ],
    );
  };

  const handleCancelOrder = (order: Order) => {
    Alert.alert(
      'Hủy Order',
      `Hủy order ${order.symbol}?`,
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Hủy Order',
          style: 'destructive',
          onPress: () => {
            console.log('Cancel order', order.id);
          },
        },
      ],
    );
  };

  const handleTPSL = (position: Position) => {
    Alert.alert(
      'TP/SL',
      `Thiết lập Take Profit/Stop Loss cho ${position.symbol}`,
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Thiết lập',
          onPress: () => {
            console.log('Set TP/SL for', position.symbol);
          },
        },
      ],
    );
  };

  const handleReverse = (position: Position) => {
    Alert.alert(
      'Đảo ngược',
      `Đảo ngược position ${position.symbol} từ ${position.side} sang ${
        position.side === 'long' ? 'short' : 'long'
      }?`,
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Đảo ngược',
          onPress: () => {
            console.log('Reverse position', position.symbol);
          },
        },
      ],
    );
  };

  const handleClose = (position: Position) => {
    Alert.alert('Đóng position', `Đóng position ${position.symbol}?`, [
      {text: 'Hủy', style: 'cancel'},
      {
        text: 'Đóng',
        style: 'destructive',
        onPress: () => {
          console.log('Close position', position.symbol);
        },
      },
    ]);
  };

  const formatNumber = (num: number, decimals: number = 2) => {
    return num.toFixed(decimals);
  };

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(num);
  };

  const getPnLColor = (pnl: number) => {
    return pnl >= 0 ? COLORS.success : COLORS.warning;
  };

  const formatDateTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const getOrderSideColor = (side: string) => {
    if (side.includes('buy') || side.includes('long')) {
      return COLORS.success;
    }
    return COLORS.warning;
  };

  const renderPosition = (position: Position) => (
    <View
      key={position.id}
      style={{
        backgroundColor: COLORS.darkerColor,
        borderRadius: 12 * scaleH,
        padding: 16 * scaleH,
        marginBottom: 12 * scaleH,
      }}>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12 * scaleH,
        }}>
        <Text font="bold" size={16} color="white">
          {position.symbol}
        </Text>
        <View style={{flexDirection: 'row', gap: 8 * scaleH}}>
          <View
            style={{
              backgroundColor:
                position.side === 'long' ? COLORS.success : COLORS.warning,
              paddingHorizontal: 8 * scaleH,
              paddingVertical: 4 * scaleH,
              borderRadius: 4 * scaleH,
            }}>
            <Text font="medium" size={12} color="white">
              {position.side === 'long' ? 'Long' : 'Short'}
            </Text>
          </View>
          <View
            style={{
              backgroundColor: COLORS.warning,
              paddingHorizontal: 8 * scaleH,
              paddingVertical: 4 * scaleH,
              borderRadius: 4 * scaleH,
            }}>
            <Text font="medium" size={12} color="white">
              {position.leverage}x
            </Text>
          </View>
          <View
            style={{
              backgroundColor: COLORS.inputPlaceHolder,
              paddingHorizontal: 8 * scaleH,
              paddingVertical: 4 * scaleH,
              borderRadius: 4 * scaleH,
            }}>
            <Text font="medium" size={12} color="white">
              {position.marginMode === 'cross' ? 'Cross' : 'Isolated'}
            </Text>
          </View>
        </View>
      </View>

      {/* PnL */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8 * scaleH,
        }}>
        <Text font="medium" size={14} color={COLORS.textDescription}>
          Unrealized PnL (USDT):
        </Text>
        <View style={{alignItems: 'flex-end'}}>
          <Text
            font="bold"
            size={16}
            color={getPnLColor(position.unrealizedPnl)}>
            {formatNumber(position.unrealizedPnl)}
          </Text>
          <Text
            font="medium"
            size={12}
            color={getPnLColor(position.unrealizedPnl)}>
            ≈{formatCurrency(position.unrealizedPnl * 26400)}{' '}
            {/* Approximate VND conversion */}
          </Text>
        </View>
      </View>

      {/* ROE */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8 * scaleH,
        }}>
        <Text font="medium" size={14} color={COLORS.textDescription}>
          ROE:
        </Text>
        <Text
          font="bold"
          size={16}
          color={getPnLColor(position.unrealizedPnlPercentage)}>
          {formatNumber(position.unrealizedPnlPercentage)}%
        </Text>
      </View>

      {/* Position Size */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8 * scaleH,
        }}>
        <Text font="medium" size={14} color={COLORS.textDescription}>
          Position ({position.symbol.split('/')[0]}):
        </Text>
        <Text font="bold" size={16} color="white">
          {formatNumber(position.size, 4)}
        </Text>
      </View>

      {/* Margin */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8 * scaleH,
        }}>
        <Text font="medium" size={14} color={COLORS.textDescription}>
          Margin (USDT):
        </Text>
        <Text font="bold" size={16} color="white">
          {formatNumber(position.margin)}
        </Text>
      </View>

      {/* MMR */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8 * scaleH,
        }}>
        <Text font="medium" size={14} color={COLORS.textDescription}>
          MMR:
        </Text>
        <Text font="bold" size={16} color="white">
          {formatNumber(position.marginRatio)}%
        </Text>
      </View>

      {/* Entry Price */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8 * scaleH,
        }}>
        <Text font="medium" size={14} color={COLORS.textDescription}>
          Entry price:
        </Text>
        <Text font="bold" size={16} color="white">
          {formatNumber(position.entryPrice)}
        </Text>
      </View>

      {/* Mark Price */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8 * scaleH,
        }}>
        <Text font="medium" size={14} color={COLORS.textDescription}>
          Mark price:
        </Text>
        <Text font="bold" size={16} color="white">
          {formatNumber(position.markPrice)}
        </Text>
      </View>

      {/* Liquidation Price */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8 * scaleH,
        }}>
        <Text font="medium" size={14} color={COLORS.textDescription}>
          Est. liq. price:
        </Text>
        <Text font="bold" size={16} color="white">
          {formatNumber(position.liquidationPrice)}
        </Text>
      </View>

      {/* Action Buttons */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginTop: 12 * scaleH,
          gap: 8 * scaleH,
        }}>
        <TouchableOpacity
          onPress={() => handleTPSL(position)}
          style={{
            flex: 1,
            backgroundColor: COLORS.buttonColor,
            paddingVertical: 8 * scaleH,
            borderRadius: 6 * scaleH,
            alignItems: 'center',
          }}>
          <Text font="medium" size={14} color="white">
            TP/SL
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handleReverse(position)}
          style={{
            flex: 1,
            backgroundColor: COLORS.inputPlaceHolder,
            paddingVertical: 8 * scaleH,
            borderRadius: 6 * scaleH,
            alignItems: 'center',
          }}>
          <Text font="medium" size={14} color="white">
            Reverse
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handleClose(position)}
          style={{
            flex: 1,
            backgroundColor: COLORS.warning,
            paddingVertical: 8 * scaleH,
            borderRadius: 6 * scaleH,
            alignItems: 'center',
          }}>
          <Text font="medium" size={14} color="white">
            Close
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

    const renderOrder = (order: Order) => (
    <View
      key={order.id}
      style={{
        backgroundColor: COLORS.darkerColor,
        borderRadius: 12 * scaleH,
        padding: 16 * scaleH,
        marginBottom: 12 * scaleH,
      }}>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12 * scaleH,
        }}>
        <Text font="bold" size={16} color="white">
          {order.symbol} >
        </Text>
        <View style={{flexDirection: 'row', gap: 8 * scaleH}}>
          <View
            style={{
              backgroundColor: getOrderSideColor(order.side),
              paddingHorizontal: 8 * scaleH,
              paddingVertical: 4 * scaleH,
              borderRadius: 4 * scaleH,
            }}>
            <Text font="medium" size={12} color="white">
              {order.side.includes('sell') ? 'Close short' : 'Close long'}
            </Text>
          </View>
          <View
            style={{
              backgroundColor: COLORS.warning,
              paddingHorizontal: 8 * scaleH,
              paddingVertical: 4 * scaleH,
              borderRadius: 4 * scaleH,
            }}>
            <Text font="medium" size={12} color="white">
              {order.leverage}x
            </Text>
          </View>
          <View
            style={{
              backgroundColor: COLORS.inputPlaceHolder,
              paddingHorizontal: 8 * scaleH,
              paddingVertical: 4 * scaleH,
              borderRadius: 4 * scaleH,
            }}>
            <Text font="medium" size={12} color="white">
              {order.marginMode === 'cross' ? 'Cross' : 'Isolated'}
            </Text>
          </View>
          <View
            style={{
              backgroundColor: COLORS.buttonColor,
              paddingHorizontal: 8 * scaleH,
              paddingVertical: 4 * scaleH,
              borderRadius: 4 * scaleH,
            }}>
            <Text font="medium" size={12} color="white">
              TP/SL
            </Text>
          </View>
          <View
            style={{
              backgroundColor: COLORS.inputPlaceHolder,
              paddingHorizontal: 8 * scaleH,
              paddingVertical: 4 * scaleH,
              borderRadius: 4 * scaleH,
            }}>
            <Text font="medium" size={12} color="white">
              USDT
            </Text>
          </View>
        </View>
      </View>

      {/* Trigger Price */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8 * scaleH,
        }}>
        <Text font="medium" size={14} color={COLORS.textDescription}>
          Trigger price(USDT):
        </Text>
        <Text font="bold" size={16} color="white">
          {order.triggerPrice ? `${order.triggerPrice >= 0 ? '≥' : '≤'}${formatNumber(order.triggerPrice)}` : 'N/A'}
        </Text>
      </View>

      {/* Order Quantity */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8 * scaleH,
        }}>
        <Text font="medium" size={14} color={COLORS.textDescription}>
          Order quantity ({order.symbol.split('/')[0]}):
        </Text>
        <Text font="bold" size={16} color="white">
          {formatNumber(order.amount, 4)}
        </Text>
      </View>

      {/* Execute Price */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8 * scaleH,
        }}>
        <Text font="medium" size={14} color={COLORS.textDescription}>
          Execute price(USDT):
        </Text>
        <Text font="bold" size={16} color="white">
          {order.executePrice || 'Market price'}
        </Text>
      </View>

      {/* Reduce Only */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8 * scaleH,
        }}>
        <Text font="medium" size={14} color={COLORS.textDescription}>
          Reduce-only:
        </Text>
        <Text font="bold" size={16} color="white">
          {order.reduceOnly ? 'Yes' : 'No'}
        </Text>
      </View>

      {/* Trigger Types */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8 * scaleH,
        }}>
        <Text font="medium" size={14} color={COLORS.textDescription}>
          Trigger types:
        </Text>
        <Text font="bold" size={16} color="white">
          {order.triggerType || 'Market price'}
        </Text>
      </View>

      {/* Timestamp */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12 * scaleH,
        }}>
        <Text font="medium" size={14} color={COLORS.textDescription}>
          Thời gian:
        </Text>
        <Text font="bold" size={16} color="white">
          {formatDateTime(order.timestamp)}
        </Text>
      </View>

      {/* Action Buttons */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginTop: 12 * scaleH,
          gap: 8 * scaleH,
        }}>
        <TouchableOpacity
          onPress={() => handleModifyOrder(order)}
          style={{
            flex: 1,
            backgroundColor: COLORS.buttonColor,
            paddingVertical: 8 * scaleH,
            borderRadius: 6 * scaleH,
            alignItems: 'center',
          }}>
          <Text font="medium" size={14} color="white">
            Modify
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handleCancelOrder(order)}
          style={{
            flex: 1,
            backgroundColor: COLORS.warning,
            paddingVertical: 8 * scaleH,
            borderRadius: 6 * scaleH,
            alignItems: 'center',
          }}>
          <Text font="medium" size={14} color="white">
            Cancel
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View>
      <Text color="white" marginTop={20 * scaleH} size={20} font="bold">
        Futures (Demo)
      </Text>

      {/* Tab Navigation */}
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
          {key: 'copy', label: 'Copy'},
          {key: 'bots', label: 'Bots(0)'},
          {key: 'assets', label: 'Assets'},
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

      {/* Filter and Actions */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16 * scaleH,
        }}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <TouchableOpacity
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
          </TouchableOpacity>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12 * scaleH,
          }}>
          <TouchableOpacity onPress={() => {
            loadPositions();
            loadOrders();
          }}>
            <Reload />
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

      {/* Content List */}
      {currentTab === 'positions' ? (
        loading ? (
          <ActivityIndicator
            style={{marginTop: 50 * scaleH}}
            size="large"
            color={COLORS.buttonColor}
          />
        ) : error ? (
          <View style={{alignItems: 'center', marginTop: 50 * scaleH}}>
            <Text color={COLORS.warning} size={16} font="medium">
              Lỗi: {error}
            </Text>
            <TouchableOpacity
              onPress={() => loadPositions()}
              style={{
                marginTop: 16 * scaleH,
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
        ) : positions.length === 0 ? (
          <View style={{alignItems: 'center', marginTop: 50 * scaleH}}>
            <Text color={COLORS.textDescription} size={16} font="medium">
              Không có position nào
            </Text>
          </View>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{paddingBottom: 20 * scaleH}}>
            {positions.map(renderPosition)}
          </ScrollView>
        )
      ) : currentTab === 'orders' ? (
        ordersLoading ? (
          <ActivityIndicator
            style={{marginTop: 50 * scaleH}}
            size="large"
            color={COLORS.buttonColor}
          />
        ) : ordersError ? (
          <View style={{alignItems: 'center', marginTop: 50 * scaleH}}>
            <Text color={COLORS.warning} size={16} font="medium">
              Lỗi: {ordersError}
            </Text>
            <TouchableOpacity
              onPress={() => loadOrders()}
              style={{
                marginTop: 16 * scaleH,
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
        ) : orders.length === 0 ? (
          <View style={{alignItems: 'center', marginTop: 50 * scaleH}}>
            <Text color={COLORS.textDescription} size={16} font="medium">
              Không có order nào
            </Text>
          </View>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{paddingBottom: 20 * scaleH}}>
            {orders.map(renderOrder)}
          </ScrollView>
        )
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

export default React.memo(PositionsContainerDemo);
