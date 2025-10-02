import {View, ImageBackground, Image, StyleSheet} from 'react-native';
import React, {useEffect, useState} from 'react';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useSelector} from 'react-redux';
import {scaleH} from '../../utils/dimensions';
import {images} from '../../constants';
import {RootStackScreenProps} from '../../../@types/navigation';
import {RootState} from '../../store';
import Animated, {useSharedValue, withSpring} from 'react-native-reanimated';

const SplashScreen = ({navigation}: RootStackScreenProps<'Splash'>) => {
  const account = useSelector((state: RootState) => state.auth);
  const logged = useSelector((state: RootState) => state.logged);
  const fastAnimated = useSharedValue(-600);
  const botAnimated = useSharedValue(-600);

  const init = async () => {
    await new Promise(resolve =>
      setTimeout(() => {
        resolve(true);
      }, 3000),
    );

    navigation.reset({
      index: 0,
      routes: [
        {
          name:
            account.token && account.loggedIn && logged.logged == 0
              ? 'Home'
              : account.token && account.loggedIn && logged.logged == 1
              ? 'Lock'
              : 'Onboard',
        },
      ],
    });
  };

  useEffect(() => {
    init();
    fastAnimated.value = withSpring(0, {mass: 1.7, duration: 8000});
    botAnimated.value = withSpring(0, {mass: 1.7, duration: 8000});
  }, []);

  return (
    <ImageBackground
      source={images.authen_background}
      style={{flex: 1, width: '100%', height: '100%', flexGrow: 1}}
      resizeMode="stretch">
      <SafeAreaView style={{flexGrow: 1}}>
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            flexDirection: 'row',
          }}>
          <Animated.Image
            source={images.splash_fast_logo}
            style={[
              styles.logo,
              {
                width: 155.66 * scaleH,
                transform: [{translateX: fastAnimated}],
              },
            ]}
            resizeMode="contain"
          />
          <Animated.Image
            source={images.splash_bot_logo}
            style={[
              styles.logo,
              {
                width: 89.43 * scaleH,
                marginLeft: 5 * scaleH,
                transform: [{translateY: botAnimated}],
              },
            ]}
            resizeMode="contain"
          />
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  logo: {
    height: 43 * scaleH,
    marginBottom: 200 * scaleH,
  },
});
