import {
  View,
  ImageBackground,
  SafeAreaView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  TouchableWithoutFeedback,
  Keyboard,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import React, {useEffect} from 'react';
import {RootStackScreenProps} from '../../../@types/navigation';
import {images} from '../../constants';
import {scaleH} from '../../utils/dimensions';
import {useTranslation} from 'react-i18next';
import {Controller, useForm} from 'react-hook-form';
import {COLORS} from '../../constants/theme';
import ArrowLeft from '../../components/svg/ArrowLeft';
import {useForgotPasswordMutation} from '../../services/modules/auth';
import Text from '../../components/Text/Text';
import TextInputComponent from '../../components/Input/TextInput';

const SendEmailScreen = ({navigation}: RootStackScreenProps<'SendEmail'>) => {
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
    },
    mode: 'onChange',
  });
  const [forgotPassword, {data, isLoading, isSuccess}] =
    useForgotPasswordMutation();
  const {t} = useTranslation('auth');
  const onSubmit = (data: any) => {
    forgotPassword({email: data.email});
  };

  useEffect(() => {
    if (data && isSuccess) {
      navigation.navigate('ResetPassword', {email: control._formValues.email});
    }
  }, [isSuccess, data]);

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
          style={{flex: 1}}>
          <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()}>
            <View style={{flexGrow: 1}}>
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
                  {t('login')}
                </Text>
              </View>
              <Text
                color={'white'}
                font="bold"
                size={24}
                marginTop={20 * scaleH}>
                {t('forgot-password')}
              </Text>
              <Text
                color={COLORS.textDescription}
                size={16}
                marginVertical={20 * scaleH}>
                {t('forget-password-info')}
              </Text>
              <TextInputComponent
                control={control}
                errors={errors}
                label={t('email-address')}
                marginTop={10 * scaleH}
                name="email"
                placeholder={t('input-email')}
                watch={watch('email')}
                setValue={setValue}
                trigger={trigger}
                oldEmail={true}
              />
              <TouchableOpacity
                style={[styles.button, errors.email && {marginTop: 6 * scaleH}]}
                onPress={handleSubmit(onSubmit)}>
                {isLoading ? (
                  <ActivityIndicator />
                ) : (
                  <Text color={'black'} center>
                    {t('send')}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default SendEmailScreen;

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
    marginTop: 26 * scaleH,
  },
});
