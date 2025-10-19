import React from 'react';
import {View, Text, StyleSheet, TextInput} from 'react-native';
import Slider from 'react-native-slider';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';

interface SliderControlProps {
  value: number;
  onValueChange: (value: number) => void;
  minimumValue: number;
  maximumValue: number;
  step?: number;
  suffix?: string;
  activeColor?: string;
  inactiveColor?: string;
  thumbColor?: string;
  disabled?: boolean;
}

const SliderControl: React.FC<SliderControlProps> = ({
  value,
  onValueChange,
  minimumValue,
  maximumValue,
  step = 1,
  suffix = '',
  activeColor = COLORS.buttonColor,
  inactiveColor = COLORS.inputPlaceHolder,
  thumbColor = COLORS.text,
  disabled = false,
}) => {
  return (
    <View style={styles.sliderContainer}>
      <View style={styles.slider}>
        <Slider
          value={value}
          onValueChange={onValueChange}
          minimumValue={minimumValue}
          maximumValue={maximumValue}
          step={step}
          minimumTrackTintColor={activeColor}
          maximumTrackTintColor={inactiveColor}
          thumbStyle={{
            width: 20,
            height: 20,
            borderRadius: 10,
            backgroundColor: disabled ? COLORS.textDescription : thumbColor,
            shadowColor: COLORS.textYellow,
            shadowOffset: {
              width: 0,
              height: 2,
            },
            shadowOpacity: 0.3,
            shadowRadius: 3,
            elevation: 4,
          }}
          trackStyle={styles.sliderTrack}
          disabled={disabled}
          animateTransitions={true}
          animationType="timing"
        />
      </View>
      <View
        style={{
          minWidth: 80,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'flex-end',
        }}>
        <TextInput
          value={(Math.round(value * 100) / 100).toString()}
          style={[
            styles.sliderValue,
            {
              paddingHorizontal: 5,
              textAlign: 'right',
              minWidth: 30,
              color: disabled ? COLORS.textDescription : COLORS.textYellow,
            },
          ]}
          keyboardType="numeric"
          onChangeText={text => {
            const numValue = parseFloat(text) || 0;
            onValueChange(numValue);
          }}
        />
        <Text
          style={[
            styles.sliderValue,
            {color: disabled ? COLORS.textDescription : COLORS.textYellow},
          ]}>
          {suffix}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  slider: {
    flex: 1,
    height: 40 * scaleH,
  },
  sliderTrack: {
    height: 10,
    borderRadius: 5,
  },
  sliderValue: {
    fontSize: 14 * scaleW,
    fontWeight: '600',
    textAlign: 'right',
  },
});

export default SliderControl;
