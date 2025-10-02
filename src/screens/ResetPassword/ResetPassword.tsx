import {
  View,
  ImageBackground,
  SafeAreaView,
  KeyboardAvoidingView,
  StyleSheet,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
} from 'react-native';
import React, {useState, useEffect} from 'react';
import {RootStackScreenProps} from '../../../@types/navigation';
import {images} from '../../constants';
import {scaleH} from '../../utils/dimensions';
import {Controller, useForm} from 'react-hook-form';
import {COLORS} from '../../constants/theme';
import {useTranslation} from 'react-i18next';
import {useResetPasswordMutation} from '../../services/modules/auth';
import Text from '../../components/Text/Text';
import ArrowLeft from '../../components/svg/ArrowLeft';
import {modalConfig} from '../../store/modal';
import {useDispatch} from 'react-redux';
import TextInputComponent from '../../components/Input/TextInput';

const ResetPassword = ({
  navigation,
  route,
}: RootStackScreenProps<'ResetPassword'>) => {
  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm({
    defaultValues: {
      otp: '',
      password: '',
      repassword: '',
    },
    mode: 'onChange',
  });
  const {t} = useTranslation('auth');
  const [resetPassword, {data, isLoading, isSuccess, error}] =
    useResetPasswordMutation();
  const dispatch = useDispatch();
  const [passwordCorrect, setPasswordCorrect] = useState<boolean>(false);

  const onSubmit = (data: any) => {
    if (passwordCorrect) {
      resetPassword({
        email: route.params.email,
        otp: parseInt(data.otp),
        newPassword: data.password,
        confirmPw: data.repassword,
      });
    }
  };

  useEffect(() => {
    if (data && isSuccess) {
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
          text1: 'Thành công',
          text2: 'Đổi mật khẩu thành công',
          visible: true,
        }),
      );
    }
  }, [data, isSuccess]);

  useEffect(() => {
    if (control._formValues.password != control._formValues.repassword) {
      setPasswordCorrect(false);
    } else {
      setPasswordCorrect(true);
    }
  }, [
    control._formValues.password,
    control._formValues.repassword,
    passwordCorrect,
  ]);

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
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{flex: 1, flexGrow: 1}}>
          <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()}>
            <ScrollView style={{flexGrow: 1}}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginTop: Platform.OS == 'ios' ? 30 * scaleH : 85 * scaleH,
                  gap: 15 * scaleH,
                }}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                  <ArrowLeft />
                </TouchableOpacity>
                <Text color={'white'} size={20}>
                  {t('forgot-password')}
                </Text>
              </View>
              <Text
                color={'white'}
                font="bold"
                size={24}
                marginTop={15 * scaleH}>
                {t('reset-password')}
              </Text>
              <Text
                color={COLORS.textDescription}
                size={16}
                marginTop={15 * scaleH}>
                {t('password-verify-info-line1')}
              </Text>
              <Text lineHeight={24 * scaleH} marginRight={50 * scaleH}>
                <Text color={COLORS.primaryColor} size={16}>
                  {route.params.email}
                </Text>
                <Text color={COLORS.textDescription} size={16}>
                  {' '}
                  {t('password-verify-info-line2')}
                </Text>
              </Text>
              <TextInputComponent
                otpError={error}
                label={t('input-otp')}
                placeholder={t('input-otp')}
                name="otp"
                errors={errors}
                control={control}
                marginTop={24 * scaleH}
              />
              <Text
                color={'white'}
                size={20}
                marginTop={
                  errors.otp || (error as any)?.data?.message == '1106'
                    ? 4 * scaleH
                    : 24 * scaleH
                }>
                {t('create-new-password')}
              </Text>
              <TextInputComponent
                secureTextEntry
                label={t('password')}
                placeholder={t('input-password')}
                name="password"
                errors={errors}
                control={control}
                marginTop={24 * scaleH}
              />
              <TextInputComponent
                secureTextEntry
                label={t('re-password')}
                placeholder={t('re-input-password')}
                name="repassword"
                errors={errors}
                control={control}
                marginTop={errors.password ? 4 * scaleH : 24 * scaleH}
              />
              <TouchableOpacity
                style={[
                  styles.button,
                  errors.repassword && {marginTop: 6 * scaleH},
                ]}
                onPress={handleSubmit(onSubmit)}>
                {isLoading ? (
                  <ActivityIndicator />
                ) : (
                  <Text color={'black'} center>
                    {t('done')}
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default ResetPassword;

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
    marginTop: 25 * scaleH,
  },
  bottomText: {
    flexDirection: 'row',
    alignSelf: 'center',
    position: 'absolute',
    bottom: 40 * scaleH,
  },
});
