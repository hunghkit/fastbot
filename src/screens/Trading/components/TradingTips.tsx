import React from 'react';
import {View} from 'react-native';
import Text from '../../../components/Text/Text';
import {COLORS} from '../../../constants/theme';
import {scaleH} from '../../../utils/dimensions';

const TradingTips: React.FC = () => {
  return (
    <View
      style={{
        marginBottom: 20 * scaleH,
      }}>
      <Text font="bold" size={16} color="white" marginBottom={12 * scaleH}>
        Trading Tips
      </Text>
      <View
        style={{
          backgroundColor: COLORS.darkerColor,
          borderRadius: 8 * scaleH,
          padding: 16 * scaleH,
        }}>
        <Text
          size={14}
          color={COLORS.textDescription}
          marginBottom={8 * scaleH}>
          💡 Luôn đặt stop loss để bảo vệ vốn đầu tư
        </Text>
        <Text
          size={14}
          color={COLORS.textDescription}
          marginBottom={8 * scaleH}>
          📊 Phân tích kỹ trước khi vào lệnh
        </Text>
        <Text size={14} color={COLORS.textDescription}>
          ⚡ Không đầu tư quá khả năng tài chính
        </Text>
      </View>
    </View>
  );
};

export default TradingTips;
