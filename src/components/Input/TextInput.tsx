// TextInputComponent.tsx
import React from 'react';
import {
  TextInput,
  TouchableOpacity,
  View,
  StyleSheet,
  Keyboard,
} from 'react-native';
import Text from '../../components/Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import ShowPassword from '../../components/svg/ShowPassword';
import HidePassword from '../../components/svg/HidePassword';
import {Controller} from 'react-hook-form';
import {useTranslation} from 'react-i18next';
import {useResetPasswordMutation} from '../../services/modules/auth';
import {useSelector} from 'react-redux';
import {RootState} from '../../store';

interface TextInputProps {
  label: string;
  placeholder: string;
  name: string;
  errors: any;
  control: any;
  secureTextEntry?: boolean;
  marginTop: any;
  otpError?: any;
  watch?: any;
  setValue?: any;
  trigger?: any;
  oldEmail?: boolean;
}

const TextInputComponent: React.FC<TextInputProps> = ({
  label,
  placeholder,
  name,
  errors,
  control,
  secureTextEntry = false,
  marginTop,
  otpError,
  watch,
  setValue,
  trigger,
  oldEmail,
}) => {
  const [showPassword, setShowPassword] = React.useState<boolean>(true);
  const emails = useSelector((state: RootState) => state.auth);
  const [focus, setFocus] = React.useState<boolean>(false);
  const {t} = useTranslation('auth');

  const emailArr = [
    {type: '@gmail.com'},
    {type: '@hotmail.com'},
    {type: '@outlook.com'},
  ];

  const handlePickMail = (type: string) => {
    setValue('email', watch + type);
    setTimeout(() => {
      Keyboard.dismiss();
      trigger('email');
    }, 200);
  };

  return (
    <>
      <Text
        color={'white'}
        size={16}
        marginTop={marginTop}
        marginBottom={10 * scaleH}>
        {label}
      </Text>
      <Controller
        control={control}
        rules={{
          maxLength: 100,
          required: `${t('input-error')}`,
          validate: value => {
            if (
              name === 'repassword' &&
              value !== control._formValues.password
            ) {
              return t('re-input-password-error');
            }
          },
          pattern:
            name == 'email'
              ? {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: `${t('input-email-error-2')}`,
                }
              : name == 'password'
              ? {
                  value:
                    /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/,
                  message: `${t('input-password-error')}`,
                }
              : undefined,
          minLength:
            name == 'password' || name == 'repassword'
              ? {
                  value: 8,
                  message: 'Mật khẩu cần ít nhất 8 kí tự',
                }
              : undefined,
        }}
        render={({field: {onChange, onBlur, value}}) => (
          <View
            style={{justifyContent: 'center', zIndex: name == 'email' ? 2 : 1}}>
            <TextInput
              cursorColor={'rgba(0, 255, 41, 1)'}
              autoCapitalize="none"
              placeholder={placeholder}
              onBlur={() => {
                onBlur;
                setFocus(false);
              }}
              onChangeText={onChange}
              onFocus={() => setFocus(true)}
              value={value}
              placeholderTextColor={COLORS.inputPlaceHolder}
              style={[
                styles.input,
                {
                  borderColor:
                    focus && name !== 'otp'
                      ? COLORS.borderFocus
                      : focus || (control._formValues.otp && name == 'otp')
                      ? COLORS.primaryColor
                      : COLORS.border,
                  backgroundColor:
                    name == 'otp' && focus
                      ? COLORS.border
                      : control._formValues.otp && name == 'otp'
                      ? COLORS.border
                      : COLORS.darkerColor,
                },
              ]}
              secureTextEntry={secureTextEntry && showPassword}
            />
            {oldEmail &&
              emails.email.length == 0 &&
              name == 'email' &&
              watch &&
              focus &&
              !watch.includes('@') && (
                <View
                  style={{
                    position: 'absolute',
                    backgroundColor: COLORS.darkerColor,
                    top: 55 * scaleH,
                    width: '100%',
                    borderRadius: 8 * scaleH,
                    zIndex: 10,
                    paddingBottom: 10 * scaleH,
                    paddingHorizontal: 10 * scaleH,
                  }}>
                  {emailArr.map((item, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => handlePickMail(item.type)}
                      style={{
                        height: 56 * scaleH,
                        justifyContent: 'center',
                        borderBottomWidth: index != 2 ? 0.3 : 0,
                        borderColor: COLORS.buttonColor,
                        padding: 10 * scaleH,
                      }}>
                      <Text font="medium" size={16} color="white">
                        {watch}
                        {item.type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            {oldEmail &&
              emails.email.length !== 0 &&
              name == 'email' &&
              watch &&
              focus &&
              !watch.includes('@') && (
                <View
                  style={{
                    position: 'absolute',
                    backgroundColor: COLORS.darkerColor,
                    top: 55 * scaleH,
                    width: '100%',
                    borderRadius: 8 * scaleH,
                    zIndex: 2,
                    paddingBottom: 10 * scaleH,
                    paddingHorizontal: 10 * scaleH,
                  }}>
                  {emails.email.map((item: any, index: number) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => {
                        setValue('email', item);
                        Keyboard.dismiss();
                        trigger('email');
                      }}
                      style={{
                        height: 56 * scaleH,
                        justifyContent: 'center',
                        borderBottomWidth: index != 2 ? 0.3 : 0,
                        borderColor: COLORS.buttonColor,
                        padding: 10 * scaleH,
                      }}>
                      <Text font="medium" size={16} color="white">
                        {item}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

            {!oldEmail &&
              emails.email.length !== 0 &&
              name == 'email' &&
              watch &&
              focus &&
              !watch.includes('@') && (
                <View
                  style={{
                    position: 'absolute',
                    backgroundColor: COLORS.darkerColor,
                    top: 55 * scaleH,
                    width: '100%',
                    borderRadius: 8 * scaleH,
                    zIndex: 10,
                    paddingBottom: 10 * scaleH,
                    paddingHorizontal: 10 * scaleH,
                  }}>
                  {emailArr.map((item, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => handlePickMail(item.type)}
                      style={{
                        height: 56 * scaleH,
                        justifyContent: 'center',
                        borderBottomWidth: index != 2 ? 0.3 : 0,
                        borderColor: COLORS.buttonColor,
                        padding: 10 * scaleH,
                      }}>
                      <Text font="medium" size={16} color="white">
                        {watch}
                        {item.type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            {secureTextEntry && (
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  alignSelf: 'flex-end',
                  right: 15 * scaleH,
                }}>
                {showPassword ? <ShowPassword /> : <HidePassword />}
              </TouchableOpacity>
            )}
          </View>
        )}
        name={name}
      />
      {errors[name] && (
        <Text
          font="medium"
          size={12}
          color={COLORS.warning}
          marginLeft={10 * scaleH}
          marginTop={5 * scaleH}>
          {errors[name].message}
        </Text>
      )}
      {(otpError?.data?.message == '1106' ||
        otpError?.data?.message ==
          'otp must be a number conforming to the specified constraints,otp should not be empty') &&
        name == 'otp' &&
        !errors[name]?.message && (
          <Text
            font="medium"
            size={12}
            color={COLORS.warning}
            marginLeft={10 * scaleH}
            marginTop={5 * scaleH}>
            {t('otp-error')}
          </Text>
        )}
    </>
  );
};

export default TextInputComponent;

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderRadius: 10 * scaleH,
    color: 'white',
    paddingHorizontal: 20 * scaleH,
    fontSize: 16 * scaleH,
    height: 50 * scaleH,
  },
});
