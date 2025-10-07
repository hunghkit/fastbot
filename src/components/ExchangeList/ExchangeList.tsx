import React, {useState, useCallback} from 'react';
import {
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import {useSelector, useDispatch} from 'react-redux';
import Text from '../Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import {
  selectExchanges,
  selectSelectedExchange,
  selectExchangeStats,
} from '../../store/exchange/selectors';
import {
  removeExchange,
  selectExchange,
  updateExchange,
  setDefaultExchange,
} from '../../store/exchange';
import {useExchangeConnection} from '../../hooks/useExchangeConnection';
import CheckCircle from '../svg/CheckCircle';
import AlertCircle from '../svg/AlertCircle';
import Edit from '../svg/Edit';
import Star from '../svg/Star';
import StarFilled from '../svg/StarFilled';
import {ExchangeConnection} from '../../store/exchange';

interface ExchangeListProps {
  onExchangeSelect?: (exchangeId: string) => void;
  showActions?: boolean;
  compact?: boolean;
  exchanges: ExchangeConnection[];
}

const ExchangeList: React.FC<ExchangeListProps> = ({
  onExchangeSelect,
  showActions = true,
  compact = false,
  exchanges,
}) => {
  const dispatch = useDispatch();
  const selectedExchange = useSelector(selectSelectedExchange);
  const [editingExchange, setEditingExchange] = useState<any>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);

  const handleExchangePress = useCallback(
    (exchangeId: string) => {
      dispatch(selectExchange(exchangeId));
      if (onExchangeSelect) {
        onExchangeSelect(exchangeId);
      }
    },
    [dispatch, onExchangeSelect],
  );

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

  const handleSetDefault = useCallback(
    (exchangeId: string) => {
      dispatch(setDefaultExchange(exchangeId));
    },
    [dispatch],
  );

  const handleEditExchange = useCallback((exchange: any) => {
    setEditingExchange(exchange);
    setEditModalVisible(true);
  }, []);

  const handleSaveEdit = useCallback(() => {
    if (editingExchange) {
      dispatch(
        updateExchange({
          id: editingExchange.id,
          updates: {},
        }),
      );
      setEditModalVisible(false);
      setEditingExchange(null);
    }
  }, [dispatch, editingExchange]);

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? COLORS.textGreen : COLORS.warning;
  };

  const getStatusIcon = (isActive: boolean) => {
    return isActive ? <CheckCircle /> : <AlertCircle />;
  };

  if (exchanges.length === 0) {
    return (
      <View
        style={{
          backgroundColor: COLORS.darkerColor,
          borderRadius: 12 * scaleH,
          padding: 20 * scaleH,
          alignItems: 'center',
        }}>
        <Text color={COLORS.textDescription} size={16} center>
          Chưa có exchange nào được kết nối
        </Text>
      </View>
    );
  }

  return (
    <>
      {exchanges.map((exchange, index) => (
        <View
          key={exchange.id}
          style={{
            backgroundColor: COLORS.darkerColor,
            borderRadius: 12 * scaleH,
            padding: 16 * scaleH,
            marginBottom: 12 * scaleH,
            borderWidth: 1,
            borderColor:
              selectedExchange?.id === exchange.id
                ? COLORS.primaryColor
                : 'transparent',
          }}>
          {/* Exchange Header */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 8 * scaleH,
            }}>
            <TouchableOpacity
              onPress={() => handleExchangePress(exchange.id)}
              style={{flex: 1}}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8 * scaleH,
                }}>
                <Text size={12} color={COLORS.text}>
                  {exchange.exchangeName}
                </Text>
                {exchange.isDefault && <StarFilled />}
                {selectedExchange?.id === exchange.id && (
                  <Text size={12} color={COLORS.primaryColor}>
                    (Đang chọn)
                  </Text>
                )}
              </View>
            </TouchableOpacity>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8 * scaleH,
              }}>
              <Text>{getStatusIcon(exchange.isActive)}</Text>
            </View>
          </View>

          {/* Exchange Details */}
          {!compact && (
            <>
              <View
                style={{
                  marginBottom: 12 * scaleH,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                }}>
                <View style={{marginBottom: 6 * scaleH}}>
                  <Text color={COLORS.textDescription} size={12}>
                    API Key
                  </Text>
                  <Text color="white" size={14} font="medium">
                    {exchange.apiKey
                      ? `${exchange.apiKey.slice(0, 12)}...`
                      : 'N/A'}
                  </Text>
                </View>
                <View style={{marginBottom: 6 * scaleH}}>
                  <Text color={COLORS.textDescription} size={12}>
                    Kết nối lúc
                  </Text>
                  <Text color="white" size={14} font="medium">
                    {formatDate(exchange.connectedAt)}
                  </Text>
                </View>
                {!!(exchange.totalTrades || exchange.totalVolume) && (
                  <View style={{marginBottom: 6 * scaleH}}>
                    <Text color={COLORS.textDescription} size={12}>
                      Thống kê
                    </Text>
                    <Text color="white" size={14} font="medium">
                      {exchange.totalTrades || 0} giao dịch •{' '}
                      {exchange.totalVolume || 0} volume
                    </Text>
                  </View>
                )}
              </View>

              <View
                style={{
                  marginBottom: 12 * scaleH,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                }}>
                <View style={{marginBottom: 6 * scaleH}}>
                  <Text color={COLORS.textDescription} size={12}>
                    Số dư
                  </Text>
                  <Text color="white" size={14} font="medium">
                    {exchange.balances?.USDT?.free?.toFixed(2) || 0}/
                  </Text>
                  <Text color="white" size={14} font="medium">
                    {exchange.balances?.USDT?.total?.toFixed(2) || 0}
                  </Text>
                </View>
                <View style={{marginBottom: 6 * scaleH}}>
                  <Text color={COLORS.textDescription} size={12}>
                    Số lệnh
                  </Text>
                  <Text color="white" size={14} font="medium">
                    {exchange.orders?.length || 0}/
                    {exchange.orders?.length || 0}
                  </Text>
                </View>
                <View style={{marginBottom: 6 * scaleH}}>
                  <Text color={COLORS.textDescription} size={12}>
                    Số vị thế
                  </Text>
                  <Text color="white" size={14} font="medium">
                    {exchange.positions?.length || 0}
                  </Text>
                </View>
              </View>
            </>
          )}

          {!!exchange.validationError && (
            <View style={{marginBottom: 6 * scaleH}}>
              <Text color={COLORS.warning} size={12}>
                Lỗi: {exchange.validationError}
              </Text>
            </View>
          )}

          {/* Action Buttons */}
          {showActions && (
            <View
              style={{
                flexDirection: 'row',
                gap: 8 * scaleH,
              }}>
              <TouchableOpacity
                onPress={() => handleSetDefault(exchange.id)}
                style={{
                  flex: 1,
                  backgroundColor: COLORS.buttonColor,
                  paddingVertical: 8 * scaleH,
                  paddingHorizontal: 12 * scaleH,
                  borderRadius: 6 * scaleH,
                  alignItems: 'center',
                  flexDirection: 'row',
                  justifyContent: 'center',
                  gap: 4 * scaleH,
                }}>
                {exchange.isDefault ? <StarFilled /> : <Star />}
                <Text font="medium" size={12} color="white">
                  {exchange.isDefault ? 'Mặc định' : 'Đặt mặc định'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  handleDisconnect(exchange.id, exchange.exchangeName)
                }
                style={{
                  backgroundColor: COLORS.warning,
                  paddingVertical: 8 * scaleH,
                  paddingHorizontal: 12 * scaleH,
                  borderRadius: 6 * scaleH,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Text size={12} color="white">
                  Ngắt
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ))}
    </>
  );
};

export default ExchangeList;
