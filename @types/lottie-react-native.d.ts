declare module 'lottie-react-native' {
  import { Component } from 'react';
  import { ViewStyle } from 'react-native';

  export interface LottieViewProps {
    source: any;
    style?: ViewStyle;
    autoPlay?: boolean;
    loop?: boolean;
    resizeMode?: 'contain' | 'cover' | 'center';
    speed?: number;
    progress?: number;
    onAnimationFinish?: () => void;
  }

  export default class LottieView extends Component<LottieViewProps> {}
}
