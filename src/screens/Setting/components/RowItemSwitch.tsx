import {View, TextInput, Switch} from 'react-native';
import React, {useState} from 'react';
import Text from '../../../components/Text/Text';
import {COLORS} from '../../../constants/theme';
import {scaleH, scaleW} from '../../../utils/dimensions';
import {useDispatch, useSelector} from 'react-redux';
import {RootState} from '../../../store';
import {
  configSetting,
  maxSetting,
  setIndividualSetting,
} from '../../../store/setting';

type RowProps = {
  content: string;
  enable: boolean;
  name: 'm5' | 'm15' | 'm30' | 'h1' | 'h4' | 'd1';
};

const RowItemSwitch: React.FC<RowProps> = ({content, enable, name}) => {
  const numSetting = useSelector(
    (state: RootState) => state.setting.maxSetting,
  );
  const dispatch = useDispatch();

  const toggleSwitch = () => {
    if (numSetting < 2 && !enable) {
      dispatch(maxSetting(numSetting + 1));
      dispatch(setIndividualSetting({setting: name, value: true}));
    } else if (enable) {
      dispatch(maxSetting(numSetting - 1));
      dispatch(setIndividualSetting({setting: name, value: false}));
    }
  };

  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
      <Text font="regular" color={COLORS.textDescription} size={16}>
        {content}
      </Text>
      <Switch
        trackColor={{false: '#767577', true: 'rgba(2, 173, 102, 1)'}}
        thumbColor={enable ? '#f4f3f4' : '#f4f3f4'}
        onValueChange={toggleSwitch}
        value={enable}
        style={{
          marginVertical: 10 * scaleH,
        }}
      />
    </View>
  );
};

export default RowItemSwitch;
