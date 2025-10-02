import {View, TouchableOpacity, Switch, ScrollView} from 'react-native';
import React from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {RootStackScreenProps} from '../../../@types/navigation';
import LayoutContainer from '../../components/Layout/LayoutContainer';
import Text from '../../components/Text/Text';
import ArrowLeft from '../../components/svg/ArrowLeft';
import {scaleH} from '../../utils/dimensions';
import {COLORS} from '../../constants/theme';
import RowItem from './components/RowItem';
import RowItemSwitch from './components/RowItemSwitch';
import {RootState, store} from '../../store';
import FailModal from '../../components/Modal/FailModal';
const SettingScreen = ({navigation}: RootStackScreenProps<'Setting'>) => {
  const settings = useSelector((state: RootState) => state.setting);
  const [settingsChange, setSettingsChange] = React.useState<boolean>(false);

  React.useEffect(() => {
    store.subscribe(() => {
      setSettingsChange(true);
    });
  }, []);

  const handleGoBack = () => {
    if (settingsChange) {
      navigation.reset({index: 0, routes: [{name: 'Home'}]});
    } else {
      navigation.goBack();
    }
  };

  return (
    <LayoutContainer>
      <ScrollView keyboardDismissMode="interactive" bounces={false}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginTop: 30 * scaleH,
            gap: 15 * scaleH,
          }}>
          <TouchableOpacity onPress={handleGoBack}>
            <ArrowLeft />
          </TouchableOpacity>
          <Text color={COLORS.primaryColor} size={20} font="bold">
            Cài đặt
          </Text>
        </View>
        <View
          style={{
            borderBottomWidth: 1,
            borderBottomColor: COLORS.darkerColor,
            paddingBottom: 10 * scaleH,
          }}>
          <Text
            size={20}
            color={COLORS.text}
            font="bold"
            marginTop={24 * scaleH}
            marginBottom={12 * scaleH}>
            Điều kiện thị trường
          </Text>
          <RowItem
            content="Quá bán"
            value={settings.highRange?.toString()}
            name="highrange"
          />
          <RowItem
            content="Quá mua"
            value={settings.lowRange?.toString()}
            name="lowrange"
          />
        </View>
        <View
          style={{
            borderBottomWidth: 1,
            borderBottomColor: COLORS.darkerColor,
            paddingBottom: 10 * scaleH,
          }}>
          <Text
            size={20}
            color={COLORS.text}
            font="bold"
            marginTop={24 * scaleH}
            marginBottom={12 * scaleH}>
            RSI-Chỉ số sức mạnh tương đối
          </Text>
          <RowItem content="RSI" value={settings.rsi?.toString()} name="rsi" />
        </View>
        <View>
          <Text
            size={20}
            color={COLORS.text}
            font="bold"
            marginTop={24 * scaleH}
            marginBottom={12 * scaleH}>
            Cấu hình thời gian hiển thị
          </Text>
          <RowItemSwitch
            content="Hiển thị M5"
            enable={settings.settings.m5}
            name="m5"
          />
          <RowItemSwitch
            content="Hiển thị M15"
            enable={settings.settings.m15}
            name="m15"
          />
          <RowItemSwitch
            content="Hiển thị M30"
            enable={settings.settings.m30}
            name="m30"
          />
          <RowItemSwitch
            content="Hiển thị H1"
            enable={settings.settings.h1}
            name="h1"
          />
          <RowItemSwitch
            content="Hiển thị H4"
            enable={settings.settings.h4}
            name="h4"
          />
          <RowItemSwitch
            content="Hiển thị D1"
            enable={settings.settings.d1}
            name="d1"
          />
        </View>
      </ScrollView>
      <FailModal />
    </LayoutContainer>
  );
};

export default SettingScreen;
