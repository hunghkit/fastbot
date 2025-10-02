import {
  View,
  ImageBackground,
  Image,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import React from 'react';
import {RootStackScreenProps} from '../../../@types/navigation';
import {SafeAreaView} from 'react-native-safe-area-context';
import {images} from '../../constants';
import {scaleH} from '../../utils/dimensions';
import Text from '../../components/Text/Text';
import {COLORS} from '../../constants/theme';
import LottieView from 'lottie-react-native';
import Animated, {
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

const OnboardScreen = ({navigation}: RootStackScreenProps<'Onboard'>) => {
  const opacity = useSharedValue(0);
  const widthLogo = useSharedValue(251.94 * scaleH);
  const heightLogo = useSharedValue(42.91 * scaleH);
  const logoY = useSharedValue(200 * scaleH);
  const handleLogin = () => {
    navigation.navigate('Login');
  };
  const handleRegister = () => {
    navigation.navigate('Register');
  };
  React.useEffect(() => {
    opacity.value = withTiming(1, {duration: 3500});
    widthLogo.value = withTiming(122.86 * scaleH, {duration: 2000});
    heightLogo.value = withTiming(21 * scaleH, {duration: 2000});
    logoY.value = withTiming(0, {duration: 1000});
  }, []);
  return (
    <ImageBackground
      source={images.authen_background}
      style={{flex: 1, width: '100%', height: '100%', flexGrow: 1}}
      resizeMode="stretch">
      <SafeAreaView
        style={{
          marginHorizontal: 15 * scaleH,
          flexGrow: 1,
          alignItems: 'center',
        }}>
        <Animated.Image
          source={images.fastbot_logo}
          style={[
            {
              width: widthLogo,
              height: heightLogo,
              marginTop: 100 * scaleH,
              marginBottom: 30 * scaleH,
              transform: [{translateY: logoY}],
            },
          ]}
        />
        <Animated.View
          style={{
            flexGrow: 1,
            flex: 1,
            width: '100%',
            height: '100%',
            alignItems: 'center',
            opacity: opacity,
          }}>
          <Text size={24} font="regular" color={COLORS.textDescription}>
            Ứng dụng SCAN RSI
          </Text>
          <Text marginBottom={30 * scaleH}>
            <Text size={30} font="bold" color={COLORS.textYellow}>
              TỰ ĐỘNG{' '}
            </Text>
            <Text size={24} font="regular" color={COLORS.textDescription}>
              và
            </Text>
            <Text size={30} font="bold" color={COLORS.textYellow}>
              {' '}
              TÙY CHỈNH
            </Text>
          </Text>
          <View
            style={{
              flexDirection: 'row',
              gap: 30 * scaleH,
            }}>
            <TouchableOpacity
              style={[
                styles.button,
                {backgroundColor: 'rgba(158, 255, 197, 1)'},
              ]}
              onPress={handleLogin}>
              <Text color={'black'} center font="bold">
                Đăng nhập
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={handleRegister}>
              <Text color={'black'} center font="bold">
                Đăng ký
              </Text>
            </TouchableOpacity>
          </View>
          <Text
            lineHeight={22}
            center
            size={16}
            font="regular"
            color={COLORS.textDescription}>
            Kết nối sàn giao dịch để tạo và{'\n'}phân tích kỹ thuật của riêng
            mình
          </Text>
          <LottieView
            style={{width: 400 * scaleH, height: 400 * scaleH}}
            resizeMode="contain"
            autoPlay
            loop
            source={require('../../assets/lottie/welcome_content.json')}
          />
        </Animated.View>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default OnboardScreen;

const styles = StyleSheet.create({
  button: {
    height: 53 * scaleH,
    width: 150 * scaleH,
    backgroundColor: COLORS.primaryColor,
    borderRadius: 10 * scaleH,
    justifyContent: 'center',
    marginBottom: 30 * scaleH,
  },
});
