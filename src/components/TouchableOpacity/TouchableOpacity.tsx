import React from 'react';
import {
  TouchableOpacity as RNTouchableOpacity,
  TouchableOpacityProps,
} from 'react-native';

const TouchableOpacity: React.FC<TouchableOpacityProps> = props => {
  return <RNTouchableOpacity {...props} />;
};

export default TouchableOpacity;
