import {View, ImageBackground, ViewStyle} from 'react-native';
import React from 'react';
import {SafeAreaView} from 'react-native-safe-area-context';
import {images} from '../../constants';
import {scaleH} from '../../utils/dimensions';

interface LayoutContainerProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

const LayoutContainer = ({children, style}: LayoutContainerProps) => {
  return (
    <ImageBackground
      source={images.mainBG}
      style={{width: '100%', height: '100%', flex: 1}}>
      <SafeAreaView style={{flex: 1}}>
        <View
          style={[
            {
              flex: 1,
              flexGrow: 1,
              marginHorizontal: 20 * scaleH,
            },
            style,
          ]}>
          {children}
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default LayoutContainer;
