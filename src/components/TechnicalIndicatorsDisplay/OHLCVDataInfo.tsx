import React from 'react';
import {View, StyleSheet} from 'react-native';
import Text from '../Text/Text';
import {Icon} from '../Icon';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';

interface OHLCVDataInfoProps {
  ohlcvCount: number;
  lastUpdate: number;
  exchangeId: string;
  symbol: string;
}

const OHLCVDataInfo: React.FC<OHLCVDataInfoProps> = ({
  ohlcvCount,
  lastUpdate,
  exchangeId,
  symbol,
}) => {
  const formatLastUpdate = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);

    if (minutes < 1) return 'Vừa xong';
    if (minutes < 60) return `${minutes} phút trước`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} giờ trước`;

    const days = Math.floor(hours / 24);
    return `${days} ngày trước`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Icon name="bar-chart" size={16} color={COLORS.primaryColor} />
        <Text font="medium" size={14} color="white" marginLeft={6 * scaleW}>
          Dữ liệu OHLCV
        </Text>
      </View>

      <View style={styles.infoGrid}>
        <View style={styles.infoItem}>
          <Text size={11} color={COLORS.textDescription}>
            Số nến:
          </Text>
          <Text size={11} color={COLORS.textGreen}>
            {ohlcvCount} candles
          </Text>
        </View>

        <View style={styles.infoItem}>
          <Text size={11} color={COLORS.textDescription}>
            Cập nhật:
          </Text>
          <Text size={11} color={COLORS.textGreen}>
            {formatLastUpdate(lastUpdate)}
          </Text>
        </View>

        <View style={styles.infoItem}>
          <Text size={11} color={COLORS.textDescription}>
            Exchange:
          </Text>
          <Text size={11} color={COLORS.textGreen}>
            {exchangeId}
          </Text>
        </View>

        <View style={styles.infoItem}>
          <Text size={11} color={COLORS.textDescription}>
            Symbol:
          </Text>
          <Text size={11} color={COLORS.textGreen}>
            {symbol}
          </Text>
        </View>
      </View>

      <View style={styles.statusContainer}>
        <Icon name="check-circle" size={12} color={COLORS.textGreen} />
        <Text size={10} color={COLORS.textGreen} marginLeft={4 * scaleW}>
          Đang sử dụng dữ liệu OHLCV để tính toán các chỉ báo kỹ thuật
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 12 * scaleH,
    marginTop: 8 * scaleH,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8 * scaleH,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  infoItem: {
    width: '48%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4 * scaleH,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8 * scaleH,
    paddingTop: 8 * scaleH,
    borderTopWidth: 1,
    borderTopColor: COLORS.inputPlaceHolder,
  },
});

export default OHLCVDataInfo;
