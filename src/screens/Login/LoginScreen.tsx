import {
  View,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  ActivityIndicator,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import React, {useState, useEffect} from 'react';
import {useDispatch} from 'react-redux';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Controller, useForm} from 'react-hook-form';
import {useTranslation} from 'react-i18next';
import {RootStackScreenProps} from '../../../@types/navigation';
import {images} from '../../constants';
import {scaleH} from '../../utils/dimensions';
import {COLORS} from '../../constants/theme';
import {useLoginMutation} from '../../services/modules/auth';
import Text from '../../components/Text/Text';
import {storeDataAuth} from '../../store/auth';
import {modalConfig} from '../../store/modal';
import ArrowLeft from '../../components/svg/ArrowLeft';
import TextInputComponent from '../../components/Input/TextInput';

const LoginScreen = ({navigation}: RootStackScreenProps<'Login'>) => {
  const {
    control,
    handleSubmit,
    formState: {errors},
    watch,
    setValue,
    trigger,
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
    mode: 'onChange',
  });
  const dispatch = useDispatch();
  const [login, {data, isSuccess, isLoading, error}] = useLoginMutation();

  const {t} = useTranslation('auth');
  const onSubmit = (data: any) => {
    login({email: data.email, password: data.password});
  };

  useEffect(() => {
    if (data && isSuccess) {
      setTimeout(
        () =>
          navigation.reset({
            index: 0,
            routes: [{name: 'Home'}],
          }),
        1000,
      );
      dispatch(
        modalConfig({
          text1: 'Đăng nhập thành công',
          text2: 'Chào mừng bạn đến với iFastBot',
          visible: true,
        }),
      );
      dispatch(
        storeDataAuth({
          loggedIn: true,
          token: (data.data as any).accessToken,
          account: (data.data as any).user,
          email: control._formValues.email,
        }),
      );
    }
  }, [data, isSuccess]);

  const handleRegister = () => {
    navigation.navigate('Register');
  };

  const handleForgetPassword = () => {
    navigation.navigate('SendEmail');
  };

  useEffect(() => {
    if ((error as any)?.data?.message == '1102') {
      setTimeout(() => {
        navigation.navigate('EmailOtpVerify', {
          email: control._formValues.email,
        });
      }, 1000);
    }
  }, [error]);

  return (
    <ImageBackground
      source={images.authenBG}
      style={{flex: 1, width: '100%', height: '100%', flexGrow: 1}}
      resizeMode="stretch">
      <SafeAreaView
        style={{
          marginHorizontal: 15 * scaleH,
          flexGrow: 1,
        }}>
        <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()}>
          <View style={{flex: 1}}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: 30 * scaleH,
                gap: 15 * scaleH,
              }}>
              <TouchableOpacity onPress={() => navigation.navigate('Onboard')}>
                <ArrowLeft />
              </TouchableOpacity>
            </View>
            <Text color={'white'} font="bold" size={24} marginTop={20 * scaleH}>
              {t('login')}
            </Text>
            <TextInputComponent
              label={t('email-address')}
              placeholder={t('input-email')}
              name="email"
              errors={errors}
              control={control}
              marginTop={20 * scaleH}
              watch={watch('email')}
              setValue={setValue}
              trigger={trigger}
              oldEmail
            />
            <TextInputComponent
              secureTextEntry
              label={t('password')}
              placeholder={t('input-password')}
              name="password"
              errors={errors}
              control={control}
              marginTop={errors.email ? 4 * scaleH : 24 * scaleH}
            />
            <Text
              onPress={handleForgetPassword}
              color={'white'}
              bold
              size={16}
              right
              marginTop={errors.password ? 4 * scaleH : 24 * scaleH}
              marginBottom={24 * scaleH}>
              {t('forgot-password')}
            </Text>
            <TouchableOpacity
              style={styles.button}
              onPress={handleSubmit(onSubmit)}>
              {isLoading ? (
                <ActivityIndicator />
              ) : (
                <Text color={'black'} center>
                  {t('login')}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </TouchableWithoutFeedback>
        <View style={styles.bottomText}>
          <Text color={COLORS.text} font="medium" size={16}>
            {t('no-account')}
            {'  '}
          </Text>
          <Text
            color={COLORS.primaryColor}
            font="medium"
            size={16}
            onPress={handleRegister}>
            {t('register')}
          </Text>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  input: {
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 10 * scaleH,
    color: 'white',
    backgroundColor: COLORS.darkerColor,
    paddingHorizontal: 20 * scaleH,
    fontSize: 16 * scaleH,
    height: 50 * scaleH,
  },
  button: {
    height: 53 * scaleH,
    width: '100%',
    backgroundColor: COLORS.primaryColor,
    borderRadius: 10 * scaleH,
    justifyContent: 'center',
  },
  bottomText: {
    flexDirection: 'row',
    alignSelf: 'center',
    position: 'absolute',
    bottom: 40 * scaleH,
  },
});
