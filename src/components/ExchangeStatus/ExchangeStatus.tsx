import React from 'react';
import {View, TouchableOpacity, Alert} from 'react-native';
import {useSelector, useDispatch} from 'react-redux';
import Text from '../Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import {RootState} from '../../store';
import {disconnectExchange} from '../../store/exchange';

interface ExchangeStatusProps {
  onConnectPress?: () => void;
  onDisconnectPress?: () => void;
}

const ExchangeStatus: React.FC<ExchangeStatusProps> = ({
  onConnectPress,
  onDisconnectPress,
}) => {
  const dispatch = useDispatch();
  const exchangeData = useSelector((state: RootState) => state.exchange);

  const handleDisconnect = () => {
    Alert.alert(
      'Ngắt kết nối',
      'Bạn có chắc chắn muốn ngắt kết nối với sàn giao dịch?',
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Ngắt kết nối',
          style: 'destructive',
          onPress: () => {
            dispatch(disconnectExchange());
            if (onDisconnectPress) {
              onDisconnectPress();
            }
          },
        },
      ],
    );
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

  if (!exchangeData.isActive || !exchangeData.exchangeName) {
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
          marginBottom: 12 * scaleH,
        }}>
        <Text font="bold" size={16} color="white">
          {exchangeData.exchangeName}
        </Text>
        <View
          style={{
            width: 8 * scaleH,
            height: 8 * scaleH,
            borderRadius: 4 * scaleH,
            backgroundColor: COLORS.textGreen,
          }}
        />
      </View>

      <View style={{marginBottom: 8 * scaleH}}>
        <Text color={COLORS.textDescription} size={12}>
          Exchange Key
        </Text>
        <Text color="white" size={14} font="medium">
          {exchangeData.exchangeKey
            ? `${exchangeData.exchangeKey.slice(0, 8)}...`
            : 'N/A'}
        </Text>
      </View>

      <View style={{marginBottom: 8 * scaleH}}>
        <Text color={COLORS.textDescription} size={12}>
          API Key
        </Text>
        <Text color="white" size={14} font="medium">
          {exchangeData.apiKey
            ? `${exchangeData.apiKey.slice(0, 8)}...`
            : 'N/A'}
        </Text>
      </View>

      <View style={{marginBottom: 12 * scaleH}}>
        <Text color={COLORS.textDescription} size={12}>
          Kết nối lúc
        </Text>
        <Text color="white" size={14} font="medium">
          {formatDate(exchangeData.connectedAt || '')}
        </Text>
      </View>

      <View
        style={{
          flexDirection: 'row',
          gap: 8 * scaleH,
        }}>
        <TouchableOpacity
          onPress={onConnectPress}
          style={{
            flex: 1,
            backgroundColor: COLORS.buttonColor,
            paddingVertical: 10 * scaleH,
            paddingHorizontal: 12 * scaleH,
            borderRadius: 6 * scaleH,
            alignItems: 'center',
          }}>
          <Text font="medium" size={12} color="white">
            Kết nối mới
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleDisconnect}
          style={{
            flex: 1,
            backgroundColor: COLORS.warning,
            paddingVertical: 10 * scaleH,
            paddingHorizontal: 12 * scaleH,
            borderRadius: 6 * scaleH,
            alignItems: 'center',
          }}>
          <Text font="medium" size={12} color="white">
            Ngắt kết nối
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ExchangeStatus;
