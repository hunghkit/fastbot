import {
  View,
  StyleSheet,
  ImageBackground,
  TextInput,
  Button,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import React, {useState, useEffect} from 'react';
import {RootStackScreenProps} from '../../../@types/navigation';
import {images} from '../../constants';
import {SafeAreaView} from 'react-native-safe-area-context';
import {scaleH} from '../../utils/dimensions';
import {Controller, useForm} from 'react-hook-form';
import {COLORS} from '../../constants/theme';
import ShowPassword from '../../components/svg/ShowPassword';
import HidePassword from '../../components/svg/HidePassword';
import CheckBox from '../../components/svg/CheckBox';
import CheckedBox from '../../components/svg/CheckedBox';
import {useTranslation} from 'react-i18next';
import {useRegisterMutation} from '../../services/modules/auth';
import Text from '../../components/Text/Text';
import ArrowLeft from '../../components/svg/ArrowLeft';
import TextInputComponent from '../../components/Input/TextInput';

const RegisterScreen = ({navigation}: RootStackScreenProps<'Register'>) => {
  const {
    control,
    handleSubmit,
    formState: {errors},
    watch,
    trigger,
    setValue,
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      repassword: '',
    },
    mode: 'onChange',
  });
  const {t} = useTranslation('auth');
  const [register, {data: responseData, isSuccess, isLoading, error}] =
    useRegisterMutation();
  const [checkBox, setCheckBox] = useState<boolean>(true);

  const onSubmit = (data: any) => {
    const {email, name, password, repassword} = data;
    if (checkBox) {
      register({
        name: name,
        confirmPw: repassword,
        email: email,
        password: password,
      });
    }
  };

  const handleLogin = () => {
    navigation.navigate('Login');
  };

  useEffect(() => {
    if (isSuccess) {
      navigation.navigate('EmailOtpVerify', {email: control._formValues.email});
    }
  }, [isSuccess]);

  return (
    <ImageBackground
      source={images.authenBG}
      style={{width: '100%', height: '100%', flexGrow: 1}}
      resizeMode="stretch">
      <SafeAreaView
        style={{
          marginHorizontal: 15 * scaleH,
          flexGrow: 1,
        }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView keyboardShouldPersistTaps="handled">
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: 20 * scaleH,
                gap: 15 * scaleH,
              }}>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <ArrowLeft />
              </TouchableOpacity>
            </View>
            <Text color={'white'} font="bold" size={24} marginTop={20 * scaleH}>
              {t('register')}
            </Text>
            <Text
              color={COLORS.textDescription}
              size={16}
              marginVertical={20 * scaleH}>
              {t('register-info')}
            </Text>
            <TextInputComponent
              label={t('input-name')}
              placeholder={t('input-name')}
              name="name"
              errors={errors}
              control={control}
              marginTop={0 * scaleH}
            />
            <TextInputComponent
              label={t('input-email')}
              placeholder={t('input-email')}
              name="email"
              errors={errors}
              control={control}
              marginTop={errors.name ? 4 * scaleH : 24 * scaleH}
              watch={watch('email')}
              setValue={setValue}
              trigger={trigger}
              oldEmail={false}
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
              onPress={() => setCheckBox(!checkBox)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: control._formState.errors.repassword
                  ? 4 * scaleH
                  : 24 * scaleH,
                marginBottom: 24 * scaleH,
              }}>
              {checkBox ? <CheckedBox /> : <CheckBox />}
              <Text color={'white'} bold size={16} marginLeft={10 * scaleH}>
                {t('policy')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={!checkBox}
              style={[
                styles.button,
                {
                  backgroundColor: checkBox
                    ? COLORS.primaryColor
                    : COLORS.buttonDisable,
                },
              ]}
              onPress={handleSubmit(onSubmit)}>
              {isLoading ? (
                <ActivityIndicator size={'large'} />
              ) : (
                <Text color={'black'} center>
                  {t('register')}
                </Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
        <View style={styles.bottomText}>
          <Text color={COLORS.text} font="medium" size={16}>
            {t('have-account')}
            {'  '}
          </Text>
          <Text
            color={COLORS.primaryColor}
            font="medium"
            size={16}
            onPress={handleLogin}>
            {t('login')}
          </Text>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default RegisterScreen;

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
