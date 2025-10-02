import {View, TouchableOpacity, StyleSheet} from 'react-native';
import React, {useEffect, useRef} from 'react';
import {COLORS} from '../../constants/theme';

const TabButton = (props: any) => {
  const {item, onPress, accessibilityState} = props;
  const focused = accessibilityState.selected;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={1}
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
      }}>
      {focused ? item.iconFocus : item.icon}
    </TouchableOpacity>
  );
};

export default TabButton;
