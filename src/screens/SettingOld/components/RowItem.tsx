import {View, TextInput} from 'react-native';
import React from 'react';
import Text from '../../../components/Text/Text';
import {COLORS} from '../../../constants/theme';
import {scaleH} from '../../../utils/dimensions';
import {useDispatch, useSelector} from 'react-redux';
import {rangeSettings} from '../../../store/setting';
import {RootState} from '../../../store';
import {modalConfig} from '../../../store/modalFail';

type RowProps = {
  content: string;
  value: any;
  name: string;
};

const RowItem: React.FC<RowProps> = ({content, value, name}) => {
  const [inputValue, setInputValue] = React.useState<string | null>(null);
  const [newValue, setNewValue] = React.useState<boolean>(false);
  const settings = useSelector((state: RootState) => state.setting);
  const dispatch = useDispatch();
  const handleChangeInput = (v: string) => {
    setNewValue(true);
    if (name == 'highrange') {
      if (parseInt(v) > 50) {
        setInputValue('50');
        dispatch(modalConfig({text: 'Quá bán không được lớn hơn 50'}));
        dispatch(
          rangeSettings({
            highRange: 50,
            lowRange: settings.lowRange,
            rsi: settings.rsi,
          }),
        );
      } else {
        setInputValue(v);
        dispatch(
          rangeSettings({
            highRange: parseInt(v),
            lowRange: settings.lowRange,
            rsi: settings.rsi,
          }),
        );
      }
    } else if (name == 'lowrange') {
      if (parseInt(v) < 50 && v.length === 2) {
        setInputValue('50');
        dispatch(modalConfig({text: 'Quá mua không được nhỏ hơn 50'}));
        dispatch(
          rangeSettings({
            highRange: settings.highRange,
            lowRange: 50,
            rsi: settings.rsi,
          }),
        );
      } else {
        setInputValue(v);
        dispatch(
          rangeSettings({
            highRange: settings.highRange,
            lowRange: parseInt(v),
            rsi: settings.rsi,
          }),
        );
      }
    } else {
      setInputValue(v);
      dispatch(
        rangeSettings({
          highRange: settings.highRange,
          lowRange: settings.lowRange,
          rsi: parseInt(v),
        }),
      );
    }
  };

  const onChange = () => {
    if (name == 'lowrange') {
      if (parseInt(inputValue ?? '') < 50) {
        setInputValue('50');
        dispatch(modalConfig({text: 'Quá mua không được nhỏ hơn 50'}));
        dispatch(
          rangeSettings({
            highRange: settings.highRange,
            lowRange: 50,
            rsi: settings.rsi,
          }),
        );
      }
    }
  };

  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
      <Text font="regular" color={COLORS.textDescription}>
        {content}
      </Text>
      <TextInput
        value={newValue ? inputValue : value}
        placeholderTextColor={'white'}
        onChangeText={v => handleChangeInput(v)}
        maxLength={2}
        onBlur={onChange}
        keyboardType="numeric"
        inputMode="numeric"
        textAlign="center"
        style={{
          fontSize: 16 * scaleH,
          width: 62 * scaleH,
          height: 32 * scaleH,
          backgroundColor: COLORS.buttonColor,
          borderRadius: 6 * scaleH,
          marginVertical: 10 * scaleH,
          alignContent: 'center',
          alignItems: 'center',
          color: 'white',
          padding: 0,
        }}
      />
    </View>
  );
};

export default RowItem;
