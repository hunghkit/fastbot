import React from 'react';
import {View, TouchableOpacity} from 'react-native';
import Text from '../Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import {useSelector} from 'react-redux';
import {
  selectActiveExchanges,
  selectSelectedExchange,
} from '../../store/exchange/selectors';

interface ExchangeFilterSummaryProps {
  selectedExchanges: string[];
  onClearFilter: () => void;
  compact?: boolean;
}

const ExchangeFilterSummary: React.FC<ExchangeFilterSummaryProps> = ({
  selectedExchanges,
  onClearFilter,
  compact = false,
}) => {
  const activeExchanges = useSelector(selectActiveExchanges);
  const selectedExchange = useSelector(selectSelectedExchange);

  const selectedExchangeNames = activeExchanges
    .filter(ex => selectedExchanges.includes(ex.id))
    .map(ex => ex.nickname || ex.exchangeName);

  const isAllSelected = selectedExchanges.length === activeExchanges.length;
  const isDefaultSelected =
    selectedExchanges.length === 1 &&
    selectedExchanges.includes(selectedExchange?.id || '');

  if (isAllSelected) {
    return (
      <View
        style={{
          backgroundColor: COLORS.textGreen,
          borderRadius: 8 * scaleH,
          padding: 8 * scaleH,
          marginBottom: 8 * scaleH,
        }}>
        <Text size={12} color="white" font="medium" center>
          ✓ Hiển thị tất cả {activeExchanges.length} exchanges
        </Text>
      </View>
    );
  }

  if (isDefaultSelected) {
    return (
      <View
        style={{
          backgroundColor: COLORS.primaryColor,
          borderRadius: 8 * scaleH,
          padding: 8 * scaleH,
          marginBottom: 8 * scaleH,
        }}>
        <Text size={12} color="white" font="medium" center>
          ✓ Chỉ hiển thị exchange mặc định:{' '}
          {selectedExchange?.nickname || selectedExchange?.exchangeName}
        </Text>
      </View>
    );
  }

  return (
    <View
      style={{
        backgroundColor: COLORS.darkerColor,
        borderRadius: 8 * scaleH,
        padding: 8 * scaleH,
        marginBottom: 8 * scaleH,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
      <View style={{flex: 1}}>
        <Text size={12} color="white" font="medium">
          ✓ Đã lọc {selectedExchanges.length}/{activeExchanges.length}{' '}
          exchanges:
        </Text>
        <Text size={11} color={COLORS.textDescription}>
          {selectedExchangeNames.join(', ')}
        </Text>
      </View>

      <TouchableOpacity
        onPress={onClearFilter}
        style={{
          backgroundColor: COLORS.warning,
          paddingHorizontal: 8 * scaleH,
          paddingVertical: 4 * scaleH,
          borderRadius: 4 * scaleH,
          marginLeft: 8 * scaleH,
        }}>
        <Text size={10} color="white" font="bold">
          CLEAR
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default ExchangeFilterSummary;
