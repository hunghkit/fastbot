import React from 'react';
import {View, ActivityIndicator} from 'react-native';
import Text from '../Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import {useMultiExchangeData} from '../../hooks/useMultiExchangeData';
import {useSelector} from 'react-redux';
import {selectActiveExchanges} from '../../store/exchange/selectors';

interface MultiExchangeRefreshIndicatorProps {
  showDetails?: boolean;
  compact?: boolean;
}

const MultiExchangeRefreshIndicator: React.FC<
  MultiExchangeRefreshIndicatorProps
> = ({showDetails = true, compact = false}) => {
  const {loading, errors} = useMultiExchangeData();

  const activeExchanges = useSelector(selectActiveExchanges);

  // Check if any exchange is loading
  const isLoading =
    loading.allDataLoading ||
    Object.values(loading.balanceLoading).some(Boolean) ||
    Object.values(loading.positionsLoading).some(Boolean) ||
    Object.values(loading.ordersLoading).some(Boolean);

  // Check if any exchange has errors
  const hasErrors =
    Object.values(errors.balanceErrors).some(Boolean) ||
    Object.values(errors.positionsErrors).some(Boolean) ||
    Object.values(errors.ordersErrors).some(Boolean) ||
    Boolean(errors.allDataError);

  // Count exchanges with data
  const exchangesWithData = activeExchanges.filter(exchange => {
    const apiKey = exchange.apiKey;
    return (
      !loading.balanceLoading[apiKey] &&
      !loading.positionsLoading[apiKey] &&
      !loading.ordersLoading[apiKey]
    );
  }).length;

  if (activeExchanges.length === 0) {
    return null;
  }

  if (compact) {
    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: 8 * scaleH,
        }}>
        {isLoading && (
          <ActivityIndicator
            size="small"
            color={COLORS.primaryColor}
            style={{marginRight: 8 * scaleH}}
          />
        )}
        <Text
          size={12}
          color={
            isLoading
              ? COLORS.primaryColor
              : hasErrors
              ? COLORS.warning
              : COLORS.textGreen
          }>
          {isLoading
            ? `Đang cập nhật ${activeExchanges.length} exchanges...`
            : hasErrors
            ? `${exchangesWithData}/${activeExchanges.length} exchanges có dữ liệu`
            : `${activeExchanges.length} exchanges đã đồng bộ`}
        </Text>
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
          marginBottom: showDetails ? 12 * scaleH : 0,
        }}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          {isLoading && (
            <ActivityIndicator
              size="small"
              color={COLORS.primaryColor}
              style={{marginRight: 8 * scaleH}}
            />
          )}
          <Text font="bold" size={16} color="white">
            Trạng thái Multi-Exchange
          </Text>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8 * scaleH,
          }}>
          <View
            style={{
              width: 8 * scaleH,
              height: 8 * scaleH,
              borderRadius: 4 * scaleH,
              backgroundColor: isLoading
                ? COLORS.primaryColor
                : hasErrors
                ? COLORS.warning
                : COLORS.textGreen,
            }}
          />
          <Text
            size={12}
            color={
              isLoading
                ? COLORS.primaryColor
                : hasErrors
                ? COLORS.warning
                : COLORS.textGreen
            }>
            {isLoading ? 'Đang tải...' : hasErrors ? 'Có lỗi' : 'Đã đồng bộ'}
          </Text>
        </View>
      </View>

      {showDetails && (
        <>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 8 * scaleH,
            }}>
            <Text color={COLORS.textDescription} size={14}>
              Exchanges đã kết nối:
            </Text>
            <Text color="white" size={14} font="medium">
              {activeExchanges.length}
            </Text>
          </View>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 8 * scaleH,
            }}>
            <Text color={COLORS.textDescription} size={14}>
              Exchanges có dữ liệu:
            </Text>
            <Text color="white" size={14} font="medium">
              {exchangesWithData}/{activeExchanges.length}
            </Text>
          </View>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}>
            <Text color={COLORS.textDescription} size={14}>
              Trạng thái:
            </Text>
            <Text color="white" size={14} font="medium">
              {isLoading ? 'Đang tải...' : hasErrors ? 'Có lỗi' : 'Đã đồng bộ'}
            </Text>
          </View>

          {hasErrors && (
            <View style={{marginTop: 12 * scaleH}}>
              <Text color={COLORS.warning} size={12}>
                Một số exchanges gặp lỗi khi tải dữ liệu
              </Text>
            </View>
          )}
        </>
      )}
    </View>
  );
};

export default MultiExchangeRefreshIndicator;
