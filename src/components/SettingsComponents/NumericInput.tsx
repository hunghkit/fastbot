import React from 'react';
import {View, Text, TextInput, StyleSheet} from 'react-native';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';

interface NumericInputProps {
  value: number;
  onValueChange: (value: number) => void;
  placeholder?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
}

const NumericInput: React.FC<NumericInputProps> = ({
  value,
  onValueChange,
  placeholder,
  suffix = '',
  min,
  max,
  step = 1,
}) => {
  const handleValueChange = (text: string) => {
    const numValue = parseFloat(text) || 0;
    let finalValue = numValue;

    if (min !== undefined && finalValue < min) {
      finalValue = min;
    }
    if (max !== undefined && finalValue > max) {
      finalValue = max;
    }

    onValueChange(finalValue);
  };

  return (
    <View style={styles.numericInputContainer}>
      <TextInput
        style={styles.numericInput}
        value={value?.toString()}
        onChangeText={handleValueChange}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textDescription}
        keyboardType="numeric"
      />
      {suffix && <Text style={styles.inputSuffix}>{suffix}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  numericInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.inputPlaceHolder,
    paddingHorizontal: 6 * scaleH,
    paddingVertical: 6 * scaleH,
    borderRadius: 3 * scaleH,
  },
  numericInput: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'System',
    color: 'white',
    backgroundColor: 'transparent',
  },
  inputSuffix: {
    fontSize: 12,
    fontFamily: 'System',
    color: COLORS.textDescription,
    marginLeft: 4 * scaleH,
  },
});

export default NumericInput;
