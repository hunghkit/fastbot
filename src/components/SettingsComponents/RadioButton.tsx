import React from 'react';
import {View, TouchableOpacity, StyleSheet} from 'react-native';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import Text from '../Text/Text';
import {Icon} from '../Icon';

interface RadioButtonProps {
  options: Array<{
    value: string;
    label: string;
    description?: string;
    disabled?: boolean;
  }>;
  value: string;
  onValueChange: (value: string) => void;
  orientation?: 'horizontal' | 'vertical';
  disabled?: boolean;
  showLabel?: boolean;
}

const RadioButton: React.FC<RadioButtonProps> = ({
  options,
  value,
  onValueChange,
  orientation = 'vertical',
  disabled = false,
  showLabel = true,
}) => {
  const containerStyle =
    orientation === 'horizontal'
      ? styles.horizontalContainer
      : styles.verticalContainer;

  return (
    <View style={containerStyle}>
      {options.map((option, index) => {
        const isSelected = value === option.value;
        const isOptionDisabled = disabled || option.disabled;

        return (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.radioItem,
              isSelected && styles.radioItemSelected,
              isOptionDisabled && styles.radioItemDisabled,
              index > 0 &&
                orientation === 'vertical' &&
                styles.radioItemSpacing,
            ]}
            onPress={() => !isOptionDisabled && onValueChange(option.value)}
            disabled={isOptionDisabled}>
            {orientation !== 'vertical' ? (
              <Text
                font="medium"
                size={12}
                color={
                  isOptionDisabled
                    ? COLORS.textDescription
                    : isSelected
                    ? 'white'
                    : COLORS.textDescription
                }>
                {option.label}
              </Text>
            ) : (
              <View style={styles.radioContent}>
                <View style={styles.radioLeft}>
                  {orientation === 'vertical' && (
                    <View
                      style={[
                        styles.radioCircle,
                        isSelected && styles.radioCircleSelected,
                        isOptionDisabled && styles.radioCircleDisabled,
                      ]}>
                      {isSelected && !isOptionDisabled && (
                        <Icon name="check" size={12} color="white" />
                      )}
                    </View>
                  )}
                  <View style={styles.radioTextContainer}>
                    <Text
                      font="medium"
                      size={12}
                      color={
                        isOptionDisabled
                          ? COLORS.textDescription
                          : isSelected
                          ? 'white'
                          : COLORS.textDescription
                      }>
                      {option.label}
                    </Text>
                    {option.description && orientation === 'vertical' && (
                      <Text
                        font="regular"
                        size={10}
                        color={COLORS.textDescription}
                        style={{marginTop: 2 * scaleH}}>
                        {option.description}
                      </Text>
                    )}
                  </View>
                </View>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  verticalContainer: {
    flexDirection: 'column',
  },
  horizontalContainer: {
    gap: 8 * scaleW,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  radioItem: {
    backgroundColor: COLORS.inputPlaceHolder,
    borderRadius: 6 * scaleH,
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 10 * scaleH,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  radioItemSelected: {
    backgroundColor: COLORS.buttonColor,
    borderColor: COLORS.buttonColor,
  },
  radioItemDisabled: {
    backgroundColor: COLORS.darkerColor,
    opacity: 0.5,
  },
  radioItemSpacing: {
    marginTop: 8 * scaleH,
  },
  radioContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  radioCircle: {
    width: 20 * scaleW,
    height: 20 * scaleW,
    borderRadius: 10 * scaleW,
    borderWidth: 2,
    borderColor: COLORS.textDescription,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12 * scaleW,
  },
  radioCircleSelected: {
    borderColor: 'white',
    backgroundColor: COLORS.buttonColor,
  },
  radioCircleDisabled: {
    borderColor: COLORS.textDescription,
    backgroundColor: 'transparent',
  },
  radioTextContainer: {
    flex: 1,
  },
});

export default RadioButton;
