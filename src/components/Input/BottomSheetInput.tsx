// TextInputComponent.tsx
import React from 'react';
import {BottomSheetTextInput} from '@gorhom/bottom-sheet';
import {StyleSheet, TouchableOpacity} from 'react-native';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import {Controller} from 'react-hook-form';
import Text from '../Text/Text';

interface TextInputProps {
  label: string;
  placeholder: string;
  name: string;
  errors: any;
  control: any;
  onBlur: () => void;
  marginTop: any;
}

const BottomSheetInput: React.FC<TextInputProps> = ({
  label,
  placeholder,
  name,
  errors,
  control,
  onBlur,
  marginTop,
}) => {
  const [focus, setFocus] = React.useState<boolean>(false);
  return (
    <>
      <Text
        font="regular"
        color="white"
        size={16}
        marginTop={marginTop}
        marginBottom={10 * scaleH}>
        {label}
      </Text>
      <Controller
        control={control}
        rules={{required: true}}
        render={({field: {onChange, value}}) => (
          <BottomSheetTextInput
            onBlur={() => {
              onBlur;
              setFocus(false);
            }}
            placeholder={placeholder}
            onChangeText={onChange}
            value={value}
            placeholderTextColor={COLORS.inputPlaceHolder}
            style={[
              styles.input,
              {
                borderColor: focus ? COLORS.borderFocus : COLORS.border,
              },
            ]}
            onFocus={() => setFocus(true)}
          />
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
          Không được để trống
        </Text>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderRadius: 10 * scaleH,
    color: 'white',
    backgroundColor: COLORS.darkerColor,
    paddingHorizontal: 20 * scaleH,
    fontSize: 16 * scaleH,
    height: 50 * scaleH,
  },
});

export default BottomSheetInput;
