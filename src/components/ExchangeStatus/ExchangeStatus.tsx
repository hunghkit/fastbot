import React from 'react';
import {View, TouchableOpacity, Alert, ScrollView} from 'react-native';
import {useSelector, useDispatch} from 'react-redux';
import Text from '../Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import {removeExchange, selectExchange} from '../../store/exchange';
import {
  selectExchanges,
  selectSelectedExchangeId,
  selectHasExchanges,
  selectHasActiveExchanges,
} from '../../store/exchange/selectors';

interface ExchangeStatusProps {
  onConnectPress?: () => void;
  onDisconnectPress?: () => void;
}

const ExchangeStatus: React.FC<ExchangeStatusProps> = ({
  onConnectPress,
  onDisconnectPress,
}) => {
  const dispatch = useDispatch();
  const exchanges = useSelector(selectExchanges);
  const selectedExchangeId = useSelector(selectSelectedExchangeId);
  const hasExchanges = useSelector(selectHasExchanges);
  const hasActiveExchanges = useSelector(selectHasActiveExchanges);

  const handleDisconnect = (exchangeId: string, exchangeName: string) => {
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
            if (onDisconnectPress) {
              onDisconnectPress();
            }
          },
        },
      ],
    );
  };

  const handleSelectExchange = (exchangeId: string) => {
    dispatch(selectExchange(exchangeId));
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!hasExchanges) {
    return (
      <View
        style={{
          backgroundColor: COLORS.darkerColor,
          borderRadius: 12 * scaleH,
          padding: 16 * scaleH,
          marginBottom: 16 * scaleH,
        }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 12 * scaleH,
          }}>
          <Text font="bold" size={16} color="white">
            Kết nối Exchange
          </Text>
          <View
            style={{
              width: 8 * scaleH,
              height: 8 * scaleH,
              borderRadius: 4 * scaleH,
              backgroundColor: COLORS.warning,
            }}
          />
        </View>
        <Text
          color={COLORS.textDescription}
          size={14}
          marginBottom={12 * scaleH}>
          Chưa kết nối với sàn giao dịch nào
        </Text>
        <TouchableOpacity
          onPress={onConnectPress}
          style={{
            backgroundColor: COLORS.buttonColor,
            paddingVertical: 12 * scaleH,
            paddingHorizontal: 16 * scaleH,
            borderRadius: 8 * scaleH,
            alignItems: 'center',
          }}>
          <Text font="medium" size={14} color="white">
            Kết nối Exchange
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View
      style={{
        backgroundColor: COLORS.darkerColor,
        borderRadius: 12 * scaleH,
        padding: 16 * scaleH,
        marginBottom: 16 * scaleH,
      }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16 * scaleH,
        }}>
        <Text font="bold" size={16} color="white">
          Exchanges ({exchanges.length})
        </Text>
        <View
          style={{
            width: 8 * scaleH,
            height: 8 * scaleH,
            borderRadius: 4 * scaleH,
            backgroundColor: hasActiveExchanges
              ? COLORS.textGreen
              : COLORS.warning,
          }}
        />
      </View>

      <ScrollView
        style={{maxHeight: 300 * scaleH}}
        showsVerticalScrollIndicator={false}>
        {exchanges.map((exchange, index) => (
          <View
            key={exchange.id}
            style={{
              backgroundColor: COLORS.inputPlaceHolder,
              borderRadius: 8 * scaleH,
              padding: 12 * scaleH,
              marginBottom: index < exchanges.length - 1 ? 8 * scaleH : 0,
              borderWidth: 1,
              borderColor:
                selectedExchangeId === exchange.id
                  ? COLORS.buttonColor
                  : 'transparent',
            }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 8 * scaleH,
              }}>
              <TouchableOpacity
                onPress={() => handleSelectExchange(exchange.id)}
                style={{flex: 1}}>
                <Text font="bold" size={14} color="white">
                  {exchange.exchangeName}
                  {selectedExchangeId === exchange.id && ' (Selected)'}
                </Text>
              </TouchableOpacity>
              <View
                style={{
                  width: 6 * scaleH,
                  height: 6 * scaleH,
                  borderRadius: 3 * scaleH,
                  backgroundColor: exchange.isActive
                    ? COLORS.textGreen
                    : COLORS.warning,
                }}
              />
            </View>

            <View style={{marginBottom: 4 * scaleH}}>
              <Text color={COLORS.textDescription} size={10}>
                API Key
              </Text>
              <Text color="white" size={12} font="medium">
                {exchange.apiKey ? `${exchange.apiKey.slice(0, 8)}...` : 'N/A'}
              </Text>
            </View>

            <View style={{marginBottom: 8 * scaleH}}>
              <Text color={COLORS.textDescription} size={10}>
                Kết nối lúc
              </Text>
              <Text color="white" size={12} font="medium">
                {formatDate(exchange.connectedAt)}
              </Text>
            </View>

            <View
              style={{
                flexDirection: 'row',
                gap: 6 * scaleH,
              }}>
              <TouchableOpacity
                onPress={onConnectPress}
                style={{
                  flex: 1,
                  backgroundColor: COLORS.buttonColor,
                  paddingVertical: 8 * scaleH,
                  paddingHorizontal: 10 * scaleH,
                  borderRadius: 4 * scaleH,
                  alignItems: 'center',
                }}>
                <Text font="medium" size={10} color="white">
                  Kết nối mới
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  handleDisconnect(exchange.id, exchange.exchangeName)
                }
                style={{
                  flex: 1,
                  backgroundColor: COLORS.warning,
                  paddingVertical: 8 * scaleH,
                  paddingHorizontal: 10 * scaleH,
                  borderRadius: 4 * scaleH,
                  alignItems: 'center',
                }}>
                <Text font="medium" size={10} color="white">
                  Ngắt kết nối
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

export default ExchangeStatus;
