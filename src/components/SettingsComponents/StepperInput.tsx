import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';

import {scaleH, scaleW} from '../../utils/dimensions';

const THEME = {
  background: '#1A1A1A',
  cardBackground: '#2A2A2A',
  primary: '#00C2A8',
  accent: '#FFD54F',
  text: '#FFFFFF',
  textSecondary: '#B0B0B0',
  border: '#3A3A3A',
};

interface StepperInputProps {
  value: number;
  onValueChange: (value: number) => void;
  minimumValue?: number;
  maximumValue?: number;
  step?: number;
}

export const StepperInput: React.FC<StepperInputProps> = ({
  value,
  onValueChange,
  minimumValue = 0,
  maximumValue = 100,
  step = 1,
}) => {
  const increment = () => {
    const newValue = Math.min(value + step, maximumValue);
    onValueChange(newValue);
  };

  const decrement = () => {
    const newValue = Math.max(value - step, minimumValue);
    onValueChange(newValue);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, value <= minimumValue && styles.buttonDisabled]}
        onPress={decrement}
        disabled={value <= minimumValue}>
        <Text
          style={[
            styles.buttonText,
            value <= minimumValue && styles.buttonTextDisabled,
          ]}>
          -
        </Text>
      </TouchableOpacity>

      <View style={styles.valueContainer}>
        <Text style={styles.valueText}>{value}</Text>
      </View>

      <TouchableOpacity
        style={[styles.button, value >= maximumValue && styles.buttonDisabled]}
        onPress={increment}
        disabled={value >= maximumValue}>
        <Text
          style={[
            styles.buttonText,
            value >= maximumValue && styles.buttonTextDisabled,
          ]}>
          +
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.border,
    borderRadius: 8 * scaleW,
    overflow: 'hidden',
  },
  button: {
    backgroundColor: THEME.primary,
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 12 * scaleH,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: THEME.border,
  },
  buttonText: {
    color: THEME.background,
    fontSize: 16 * scaleW,
    fontWeight: 'bold',
  },
  buttonTextDisabled: {
    color: THEME.textSecondary,
  },
  valueContainer: {
    flex: 1,
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 12 * scaleH,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: THEME.border,
  },
  valueText: {
    color: THEME.text,
    fontSize: 16 * scaleW,
    fontWeight: '600',
  },
});
