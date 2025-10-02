declare module 'react-native-slider' {
  import { Component } from 'react';
  import { ViewStyle } from 'react-native';

  export interface SliderProps {
    style?: ViewStyle;
    value?: number;
    onValueChange?: (value: number) => void;
    minimumValue?: number;
    maximumValue?: number;
    step?: number;
    minimumTrackTintColor?: string;
    maximumTrackTintColor?: string;
    thumbStyle?: ViewStyle;
    trackStyle?: ViewStyle;
    disabled?: boolean;
    animateTransitions?: boolean;
    animationType?: 'spring' | 'timing';
    orientation?: 'horizontal' | 'vertical';
    thumbTouchSize?: { width: number; height: number };
    debugTouchArea?: boolean;
    onSlidingStart?: (value: number) => void;
    onSlidingComplete?: (value: number) => void;
  }

  export default class Slider extends Component<SliderProps> {}
}
