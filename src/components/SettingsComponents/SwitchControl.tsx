import React from 'react';
import {View, TouchableOpacity} from 'react-native';
import Text from '../Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';

interface SwitchControlProps {
  title: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  description?: string;
  disabled?: boolean;
}

const SwitchControl: React.FC<SwitchControlProps> = ({
  title,
  value,
  onValueChange,
  description,
  disabled = false,
}) => {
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
          marginBottom: description ? 8 * scaleH : 0,
        }}>
        <Text font="medium" size={16} color="white">
          {title}
        </Text>

        <TouchableOpacity
          onPress={() => !disabled && onValueChange(!value)}
          disabled={disabled}
          style={{
            width: 50 * scaleH,
            height: 30 * scaleH,
            borderRadius: 15 * scaleH,
            backgroundColor: value
              ? COLORS.primaryColor
              : COLORS.inputPlaceHolder,
            padding: 2 * scaleH,
            opacity: disabled ? 0.5 : 1,
          }}>
          <View
            style={{
              width: 26 * scaleH,
              height: 26 * scaleH,
              borderRadius: 13 * scaleH,
              backgroundColor: 'white',
              transform: [{translateX: value ? 20 * scaleH : 0}],
            }}
          />
        </TouchableOpacity>
      </View>

      {description && (
        <Text size={12} color={COLORS.textDescription}>
          {description}
        </Text>
      )}
    </View>
  );
};

export default SwitchControl;
