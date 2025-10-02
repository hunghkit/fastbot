import {
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {RootStackScreenProps} from '../../../@types/navigation';
import {images} from '../../constants';
import {scaleH} from '../../utils/dimensions';
import Text from '../../components/Text/Text';
import {Controller, useForm} from 'react-hook-form';
import {COLORS} from '../../constants/theme';
import {useTranslation} from 'react-i18next';
import {useVerifyOTPMutation} from '../../services/modules/auth';
import {useDispatch} from 'react-redux';
import {modalConfig} from '../../store/modal';
import ArrowLeft from '../../components/svg/ArrowLeft';
import TextInputComponent from '../../components/Input/TextInput';

const EmailVerifyScreen = ({
  navigation,
  route,
}: RootStackScreenProps<'EmailOtpVerify'>) => {
  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm({
    defaultValues: {
      code: '',
    },
    mode: 'onChange',
  });
  const [otpVerify, {data, isLoading, isSuccess, error}] =
    useVerifyOTPMutation();
  const {t} = useTranslation('auth');
  const dispatch = useDispatch();
  const onSubmit = (data: any) => {
    otpVerify({email: route.params.email, otp: parseInt(data.code)});
  };
  useEffect(() => {
    if (isSuccess && data) {
      setTimeout(
        () =>
          navigation.reset({
            index: 0,
            routes: [{name: 'Login'}],
          }),
        1000,
      );
      dispatch(
        modalConfig({
          text1: 'Đăng ký tài khoản thành công',
          text2: 'Chúc mừng bạn đã hoàn tất đăng ký',
          visible: true,
        }),
      );
    }
  }, [data, isSuccess]);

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
        <View
          style={{
            marginTop: 60 * scaleH,
            marginBottom: 24 * scaleH,
          }}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ArrowLeft />
          </TouchableOpacity>
        </View>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{flex: 1}}>
          <Text color={'white'} font="bold" size={24}>
            {t('otp-verify')}
          </Text>
          <Text
            color={COLORS.textDescription}
            size={16}
            marginTop={15 * scaleH}>
            {t('otp-verify-info-line1')}
          </Text>
          <Text lineHeight={24 * scaleH} marginRight={50 * scaleH}>
            <Text color={COLORS.primaryColor} size={16}>
              {route.params.email}
            </Text>
            <Text color={COLORS.textDescription} size={16}>
              {' '}
              {t('otp-verify-info-line2')}
            </Text>
          </Text>
          {/* FirstName */}
          <TextInputComponent
            otpError={error}
            label={t('input-otp')}
            placeholder={t('input-otp')}
            name="otp"
            errors={errors}
            control={control}
            marginTop={24 * scaleH}
          />
          <TouchableOpacity
            style={[
              styles.button,
              {
                marginTop:
                  errors.code ||
                  (error as any)?.data?.message ==
                    'otp must be a number conforming to the specified constraints,otp should not be empty'
                    ? 4 * scaleH
                    : 24 * scaleH,
              },
            ]}
            onPress={handleSubmit(onSubmit)}>
            {isLoading ? (
              <ActivityIndicator size={'large'} />
            ) : (
              <Text color={'black'} center>
                {t('otp-verify')}
              </Text>
            )}
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default EmailVerifyScreen;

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
});
