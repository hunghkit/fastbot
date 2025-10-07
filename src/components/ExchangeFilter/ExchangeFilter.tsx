import React, {useState, useMemo} from 'react';
import {View, TouchableOpacity, ScrollView} from 'react-native';
import Text from '../Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import {useSelector} from 'react-redux';
import {
  selectActiveExchanges,
  selectSelectedExchange,
} from '../../store/exchange/selectors';
import CheckCircle from '../svg/CheckCircle';

interface ExchangeFilterProps {
  selectedExchanges: string[];
  onExchangeToggle: (exchangeId: string) => void;
  onSelectAll: () => void;
  onSelectNone: () => void;
  onSelectDefault: () => void;
  compact?: boolean;
}

const ExchangeFilter: React.FC<ExchangeFilterProps> = ({
  selectedExchanges,
  onExchangeToggle,
  onSelectAll,
  onSelectNone,
  onSelectDefault,
  compact = false,
}) => {
  const activeExchanges = useSelector(selectActiveExchanges);
  const selectedExchange = useSelector(selectSelectedExchange);
  const [isExpanded, setIsExpanded] = useState(false);

  const allSelected = selectedExchanges.length === activeExchanges.length;
  const noneSelected = selectedExchanges.length === 0;
  const defaultSelected = selectedExchanges.includes(
    selectedExchange?.id || '',
  );

  const renderExchangeItem = (exchange: any) => {
    const isSelected = selectedExchanges.includes(exchange.id);

    return (
      <TouchableOpacity
        key={exchange.id}
        onPress={() => onExchangeToggle(exchange.id)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 8 * scaleH,
          paddingHorizontal: 12 * scaleH,
          backgroundColor: COLORS.inputPlaceHolder,
          borderRadius: 6 * scaleH,
          marginBottom: 4 * scaleH,
        }}>
        <View
          style={{
            width: 20 * scaleH,
            height: 20 * scaleH,
            borderRadius: 4 * scaleH,
            backgroundColor: isSelected
              ? COLORS.inputPlaceHolder
              : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 8 * scaleH,
          }}>
          {isSelected && <CheckCircle size={12} color={COLORS.primaryColor} />}
        </View>

        <View style={{flex: 1}}>
          <Text size={14} color={isSelected ? 'white' : 'white'} font="medium">
            {exchange.nickname || exchange.exchangeName}
          </Text>
          {exchange.nickname && (
            <Text
              size={12}
              color={
                isSelected ? 'rgba(255,255,255,0.7)' : COLORS.textDescription
              }>
              {exchange.exchangeName}
            </Text>
          )}
        </View>

        {exchange.isDefault && (
          <View
            style={{
              backgroundColor: COLORS.textGreen,
              paddingHorizontal: 6 * scaleH,
              paddingVertical: 2 * scaleH,
              borderRadius: 4 * scaleH,
              marginLeft: 8 * scaleH,
            }}>
            <Text size={10} color="white" font="bold">
              DEFAULT
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (compact) {
    return (
      <View
        style={{
          backgroundColor: COLORS.darkerColor,
          borderRadius: 8 * scaleH,
          padding: 12 * scaleH,
          marginBottom: 12 * scaleH,
        }}>
        <TouchableOpacity
          onPress={() => setIsExpanded(!isExpanded)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <Text font="bold" size={14} color="white">
            Lọc theo Exchange ({selectedExchanges.length}/
            {activeExchanges.length})
          </Text>
          <Text size={12} color={COLORS.textDescription}>
            {isExpanded ? 'Thu gọn' : 'Mở rộng'}
          </Text>
        </TouchableOpacity>

        {isExpanded && (
          <View style={{marginTop: 12 * scaleH}}>
            {/* Quick Actions */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginBottom: 12 * scaleH,
              }}>
              <TouchableOpacity
                onPress={onSelectAll}
                style={{
                  backgroundColor: allSelected
                    ? COLORS.buttonColor
                    : COLORS.inputPlaceHolder,
                  paddingVertical: 6 * scaleH,
                  paddingHorizontal: 8 * scaleH,
                  borderRadius: 4 * scaleH,
                  flex: 1,
                  marginRight: 4 * scaleH,
                }}>
                <Text size={12} color="white" font="medium" center>
                  Tất cả
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={onSelectNone}
                style={{
                  backgroundColor: noneSelected
                    ? COLORS.warning
                    : COLORS.inputPlaceHolder,
                  paddingVertical: 6 * scaleH,
                  paddingHorizontal: 8 * scaleH,
                  borderRadius: 4 * scaleH,
                  flex: 1,
                  marginHorizontal: 4 * scaleH,
                }}>
                <Text size={12} color="white" font="medium" center>
                  Không chọn
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={onSelectDefault}
                style={{
                  backgroundColor: defaultSelected
                    ? COLORS.textGreen
                    : COLORS.inputPlaceHolder,
                  paddingVertical: 6 * scaleH,
                  paddingHorizontal: 8 * scaleH,
                  borderRadius: 4 * scaleH,
                  flex: 1,
                  marginLeft: 4 * scaleH,
                }}>
                <Text size={12} color="white" font="medium" center>
                  Mặc định
                </Text>
              </TouchableOpacity>
            </View>

            {/* Exchange List */}
            <ScrollView
              style={{maxHeight: 200 * scaleH}}
              showsVerticalScrollIndicator={false}>
              {activeExchanges.map(renderExchangeItem)}
            </ScrollView>
          </View>
        )}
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
      <Text font="bold" size={16} color="white" marginBottom={12}>
        Lọc theo Exchange ({selectedExchanges.length}/{activeExchanges.length})
      </Text>

      {/* Quick Actions */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginBottom: 16 * scaleH,
        }}>
        <TouchableOpacity
          onPress={onSelectAll}
          style={{
            backgroundColor: allSelected
              ? COLORS.buttonColor
              : COLORS.inputPlaceHolder,
            paddingVertical: 8 * scaleH,
            paddingHorizontal: 12 * scaleH,
            borderRadius: 6 * scaleH,
            flex: 1,
            marginRight: 6 * scaleH,
          }}>
          <Text size={14} color="white" font="medium" center>
            Tất cả
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onSelectNone}
          style={{
            backgroundColor: noneSelected
              ? COLORS.warning
              : COLORS.inputPlaceHolder,
            paddingVertical: 8 * scaleH,
            paddingHorizontal: 12 * scaleH,
            borderRadius: 6 * scaleH,
            flex: 1,
            marginHorizontal: 6 * scaleH,
          }}>
          <Text size={14} color="white" font="medium" center>
            Không chọn
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onSelectDefault}
          style={{
            backgroundColor: defaultSelected
              ? COLORS.textGreen
              : COLORS.inputPlaceHolder,
            paddingVertical: 8 * scaleH,
            paddingHorizontal: 12 * scaleH,
            borderRadius: 6 * scaleH,
            flex: 1,
            marginLeft: 6 * scaleH,
          }}>
          <Text size={14} color="white" font="medium" center>
            Mặc định
          </Text>
        </TouchableOpacity>
      </View>

      {/* Exchange List */}
      <ScrollView
        style={{maxHeight: 300 * scaleH}}
        showsVerticalScrollIndicator={false}>
        {activeExchanges.map(renderExchangeItem)}
      </ScrollView>
    </View>
  );
};

export default ExchangeFilter;
