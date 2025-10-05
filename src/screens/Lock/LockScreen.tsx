import {
  View,
  ImageBackground,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import React, {useEffect} from 'react';
import TouchID, {AuthenticateConfig} from 'react-native-touch-id';
import {RootStackScreenProps} from '../../../@types/navigation';
import Text from '../../components/Text/Text';
import {images} from '../../constants';
import {COLORS} from '../../constants/theme';
import {SafeAreaView} from 'react-native-safe-area-context';
import {scaleH} from '../../utils/dimensions';
import {useSelector} from 'react-redux';
import {RootState} from '../../store';
import {maskEmail} from '../../utils';

const LockScreen = ({navigation}: RootStackScreenProps<'Lock'>) => {
  const account = useSelector((state: RootState) => state.auth.account);
  const optionConfig: AuthenticateConfig = {
    title: 'Vui lòng xác thực',
    imageColor: 'white',
    imageErrorColor: 'white',
    sensorDescription: 'Vân tay',
    sensorErrorDescription: 'Lỗi',
    cancelText: 'Huỷ',
    fallbackLabel: 'Hiển thị mật khẩu',
    unifiedErrors: false,
    passcodeFallback: true,
  };
  const handleUnlock = () => {
    TouchID.authenticate('Vui lòng xác thực', optionConfig)
      .then((success: any) => {
        navigation.navigate('MainTabs');
      })
      .catch((error: any) => {});
  };

  const handleLogin = () => {
    navigation.navigate('Login');
  };

  return (
    <ImageBackground source={images.unlock_bg} style={{flexGrow: 1}}>
      <SafeAreaView>
        <View
          style={{
            marginHorizontal: 20 * scaleH,
            flexGrow: 1,
            height: '95%',
          }}>
          <Text
            font="medium"
            marginTop={70 * scaleH}
            color={COLORS.text}
            size={24}>
            Chào mừng bạn đã trở lại!
          </Text>
          <Text
            font="regular"
            size={16}
            color={COLORS.text}
            marginTop={5 * scaleH}>
            {maskEmail(account?.email ?? '')}
          </Text>
          <Text marginTop={25 * scaleH}>
            <Text font="medium" color={COLORS.inputPlaceHolder}>
              Luôn có cơ hội để tạo ra{' '}
            </Text>
            <Text font="medium" color={COLORS.primaryColor}>
              Sự khác biệt,{'\n'}
            </Text>
            <Text font="medium" color={COLORS.inputPlaceHolder}>
              Nắm bắt xu thế của thời đại để gây dựng{'\n'}
            </Text>
            <Text font="medium" color={COLORS.primaryColor}>
              Sự nghiệp{' '}
            </Text>
            <Text font="medium" color={COLORS.inputPlaceHolder}>
              Cho bản thân!
            </Text>
          </Text>
          <TouchableOpacity onPress={handleUnlock}>
            <ImageBackground
              source={images.darkerButton}
              resizeMode="stretch"
              style={{
                width: 370 * scaleH,
                height: 53 * scaleH,
                justifyContent: 'center',
                alignItems: 'center',
                alignSelf: 'center',
                marginTop: 35 * scaleH,
              }}>
              <Text color={COLORS.text}>Nhấn tiếp tục</Text>
            </ImageBackground>
          </TouchableOpacity>
          <Text
            style={styles.bottomText}
            center
            color={COLORS.text}
            font="medium"
            size={16}
            onPress={handleLogin}>
            Đăng xuất
          </Text>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default LockScreen;

const styles = StyleSheet.create({
  bottomText: {
    alignSelf: 'center',
    position: 'absolute',
    bottom: 0,
  },
});
