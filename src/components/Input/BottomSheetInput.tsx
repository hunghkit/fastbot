// TextInputComponent.tsx
import React from 'react';
import {BottomSheetTextInput} from '@gorhom/bottom-sheet';
import {StyleSheet, TouchableOpacity, View} from 'react-native';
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
    <View
      style={{
        backgroundColor: COLORS.inputPlaceHolder,
        paddingHorizontal: 6 * scaleH,
        paddingVertical: 6 * scaleH,
        borderRadius: 3 * scaleH,
        marginTop: marginTop,
        marginBottom: 8 * scaleH,
      }}>
      <Text
        font="medium"
        size={10}
        color={COLORS.textDescription}
        marginBottom={4 * scaleH}>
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
            placeholderTextColor={COLORS.textDescription}
            style={[
              styles.input,
              {
                borderColor: focus ? COLORS.borderFocus : 'transparent',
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
          size={10}
          color={COLORS.warning}
          marginTop={4 * scaleH}>
          Không được để trống
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  input: {
    borderWidth: 0,
    color: 'white',
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
    fontSize: 12,
    fontFamily: 'System',
    height: 'auto',
    minHeight: 20 * scaleH,
  },
});

export default BottomSheetInput;
