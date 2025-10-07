import React from 'react';
import {TouchableOpacity, View} from 'react-native';
import Text from '../Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import Reload from '../svg/Reload';
import {useMultiExchangeData} from '../../hooks/useMultiExchangeData';
import {useSelector} from 'react-redux';
import {selectActiveExchanges} from '../../store/exchange/selectors';

interface MultiExchangeRefreshButtonProps {
  onRefresh?: () => void;
  showLabel?: boolean;
  compact?: boolean;
}

const MultiExchangeRefreshButton: React.FC<MultiExchangeRefreshButtonProps> = ({
  onRefresh,
  showLabel = true,
  compact = false,
}) => {
  const {fetchAllData, loading} = useMultiExchangeData();

  const activeExchanges = useSelector(selectActiveExchanges);

  const handleRefresh = async () => {
    if (activeExchanges.length > 0) {
      try {
        await fetchAllData();
        onRefresh?.();
      } catch (error) {
        console.error('Error refreshing multi-exchange data:', error);
      }
    }
  };

  const isLoading =
    loading.allDataLoading ||
    Object.values(loading.balanceLoading).some(Boolean) ||
    Object.values(loading.positionsLoading).some(Boolean) ||
    Object.values(loading.ordersLoading).some(Boolean);

  if (activeExchanges.length === 0) {
    return null;
  }

  if (compact) {
    return (
      <TouchableOpacity
        onPress={handleRefresh}
        disabled={isLoading}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 8 * scaleH,
          paddingHorizontal: 12 * scaleH,
          backgroundColor: COLORS.darkerColor,
          borderRadius: 8 * scaleH,
          opacity: isLoading ? 0.6 : 1,
        }}>
        <Reload loading={isLoading} size={16} color={COLORS.primaryColor} />
        {showLabel && (
          <Text
            size={12}
            color={COLORS.primaryColor}
            font="medium"
            marginLeft={6 * scaleH}>
            Refresh
          </Text>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={handleRefresh}
      disabled={isLoading}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12 * scaleH,
        paddingHorizontal: 16 * scaleH,
        backgroundColor: COLORS.primaryColor,
        borderRadius: 12 * scaleH,
        opacity: isLoading ? 0.6 : 1,
        marginBottom: 16 * scaleH,
      }}>
      <Reload loading={isLoading} size={20} color="white" />
      {showLabel && (
        <Text size={16} color="white" font="bold" marginLeft={8 * scaleH}>
          {isLoading
            ? `Đang cập nhật ${activeExchanges.length} exchanges...`
            : `Cập nhật dữ liệu từ ${activeExchanges.length} exchanges`}
        </Text>
      )}
    </TouchableOpacity>
  );
};

export default MultiExchangeRefreshButton;
