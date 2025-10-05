import {View, ImageBackground, ViewStyle} from 'react-native';
import React from 'react';
import {
  Edges,
  SafeAreaView,
  SafeAreaViewProps,
} from 'react-native-safe-area-context';
import {images} from '../../constants';
import {scaleH} from '../../utils/dimensions';

interface LayoutContainerProps extends SafeAreaViewProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: number;
  safeArea?: boolean;
  safeAreaStyle?: ViewStyle;
  noBottomSafeArea?: boolean;
}

const LayoutContainer = ({
  children,
  style,
  padding,
  safeArea = true,
  safeAreaStyle,
  noBottomSafeArea = false,
  ...props
}: LayoutContainerProps) => {
  const ViewContainer = safeArea ? SafeAreaView : View;

  let edges = ['top', 'left', 'right', 'bottom'];
  if (noBottomSafeArea) {
    edges = edges.filter(edge => edge !== 'bottom');
  }

  return (
    <ImageBackground
      source={images.mainBG}
      style={{width: '100%', height: '100%', flex: 1}}>
      <ViewContainer
        style={[
          {flex: 1},
          safeAreaStyle,
          noBottomSafeArea && {paddingBottom: 0},
        ]}
        edges={edges as Edges}
        {...props}>
        <View
          style={[
            {
              flex: 1,
              flexGrow: 1,
              paddingHorizontal:
                typeof padding === 'number' ? padding * scaleH : undefined,
            },
            style,
          ]}>
          {children}
        </View>
      </ViewContainer>
    </ImageBackground>
  );
};

export default LayoutContainer;
