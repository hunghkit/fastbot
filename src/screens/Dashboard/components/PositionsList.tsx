import {
  View,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import React from 'react';
import {useNavigation} from '@react-navigation/native';
import Text from '../../../components/Text/Text';
import {COLORS} from '../../../constants/theme';
import {scaleH} from '../../../utils/dimensions';
import {Position} from '../../../store/ccxt/index';

type PositionsListProps = {
  positions: Position[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onCloseAll: () => void;
};

const PositionsList: React.FC<PositionsListProps> = ({
  positions,
  loading,
  error,
  onRefresh,
  onCloseAll,
}) => {
  const navigation = useNavigation();

  const handlePositionPress = (position: Position) => {
    (navigation as any).navigate('CurrencyDetailScreen', {
      symbol: position.symbol,
    });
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
            // TODO: Implement TP/SL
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
            // TODO: Implement reverse position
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
          // TODO: Implement close position
          console.log('Close position', position.symbol);
        },
      },
    ]);
  };

  const formatNumber = (num: number, decimals: number = 2) => {
    return !num ? '0' : parseFloat(num?.toString()).toFixed(decimals);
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

  const renderPosition = (position: Position) => (
    <TouchableOpacity
      key={position.id}
      onPress={() => handlePositionPress(position)}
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
        <View style={{flex: 1}}>
          <Text size={14} color="white">
            {position.symbol}
          </Text>
          {position.exchangeName && (
            <Text size={12} color={COLORS.textDescription}>
              {position.exchangeName}
            </Text>
          )}
        </View>
        <View style={{flexDirection: 'row', gap: 8 * scaleH}}>
          <View
            style={{
              backgroundColor:
                position.side === 'long' ? COLORS.textGreen : COLORS.warning,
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
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          gap: 8 * scaleH,
          marginBottom: 8 * scaleH,
        }}>
        {/* PnL */}
        <View
          style={{
            justifyContent: 'space-between',
            marginBottom: 8 * scaleH,
          }}>
          <Text font="medium" size={12} color={COLORS.textDescription}>
            Unrealized PnL (USDT):
          </Text>
          <View
            style={{
              alignItems: 'flex-end',
              flexDirection: 'row',
              gap: 8 * scaleH,
            }}>
            <Text
              font="bold"
              size={14}
              color={getPnLColor(position.unrealizedPnl)}>
              {formatNumber(position.unrealizedPnl)}
            </Text>
            <Text size={12} color={getPnLColor(position.unrealizedPnl)}>
              ≈ {formatCurrency(position.unrealizedPnl * 26400)}
            </Text>
          </View>
        </View>
        {/* ROE */}
        <View
          style={{
            alignItems: 'flex-end',
            marginBottom: 8 * scaleH,
          }}>
          <Text font="medium" size={12} color={COLORS.textDescription}>
            ROE:
          </Text>
          <Text
            font="bold"
            size={14}
            color={getPnLColor(position.unrealizedPnlPercentage)}>
            {formatNumber(position.unrealizedPnlPercentage)}%
          </Text>
        </View>
      </View>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          gap: 8 * scaleH,
          marginBottom: 12 * scaleH,
        }}>
        {/* Position Size */}
        <View>
          <Text font="medium" size={14} color={COLORS.textDescription}>
            Position:
          </Text>
          <Text size={14} color="white">
            {formatNumber(position.size, 4)}
          </Text>
        </View>

        {/* Margin */}
        <View>
          <Text font="medium" size={14} color={COLORS.textDescription}>
            Margin (USDT):
          </Text>
          <Text size={14} color="white">
            {formatNumber(position.margin)}
          </Text>
        </View>

        {/* MMR */}
        <View>
          <Text font="medium" size={14} color={COLORS.textDescription}>
            MMR:
          </Text>
          <Text size={14} color="white" right>
            {formatNumber(position.marginRatio)}%
          </Text>
        </View>
      </View>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          gap: 8 * scaleH,
          marginBottom: 8 * scaleH,
        }}>
        {/* Entry Price */}
        <View>
          <Text
            size={14}
            color={COLORS.textDescription}
            marginBottom={8 * scaleH}>
            Entry price:
          </Text>
          <Text size={14} color="white">
            {formatNumber(position.entryPrice)}
          </Text>
        </View>

        {/* Mark Price */}
        <View>
          <Text
            font="medium"
            size={14}
            color={COLORS.textDescription}
            marginBottom={8 * scaleH}>
            Mark price:
          </Text>
          <Text size={14} color="white">
            {formatNumber(position.markPrice)}
          </Text>
        </View>

        {/* Liquidation Price */}
        <View>
          <Text
            font="medium"
            size={14}
            color={COLORS.textDescription}
            marginBottom={8 * scaleH}>
            Est. liq. price:
          </Text>
          <Text size={14} color="white" right>
            {formatNumber(position.liquidationPrice)}
          </Text>
        </View>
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
    </TouchableOpacity>
  );

  if (loading && positions.length === 0) {
    return (
      <ActivityIndicator
        style={{marginTop: 50 * scaleH}}
        size="large"
        color={COLORS.buttonColor}
      />
    );
  }

  if (error) {
    return (
      <View style={{alignItems: 'center', marginTop: 50 * scaleH}}>
        <Text color={COLORS.warning} size={16} font="medium">
          Lỗi: {error}
        </Text>
        <TouchableOpacity
          onPress={onRefresh}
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
    );
  }

  if (positions.length === 0) {
    return (
      <View style={{alignItems: 'center', marginTop: 50 * scaleH}}>
        <Text color={COLORS.textDescription} size={16} font="medium">
          Không có position nào
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{paddingBottom: 20 * scaleH}}>
      {positions.map(renderPosition)}
    </ScrollView>
  );
};

export default React.memo(PositionsList);
