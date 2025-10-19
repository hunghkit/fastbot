import {View, TouchableOpacity, ImageBackground} from 'react-native';
import React from 'react';
import {scaleH, scaleW} from '../../../utils/dimensions';
import Connection from '../../../components/svg/Connection';
import Setting from '../../../components/svg/Setting';
import {useNavigation} from '@react-navigation/native';
import {COLORS} from '../../../constants/theme';
import Text from '../../../components/Text/Text';
import {Analytic} from '../../../components/svg/Analytic';

type ButtonProps = {
  setShowConnect: (bl: boolean) => void;
};

const ButtonContainer: React.FC<ButtonProps> = ({setShowConnect}) => {
  const navigation = useNavigation();
  const iconArr = [
    {
      icon: <Connection />,
      name: 'Kết nối',
      callback: () => setShowConnect(true),
    },
    {
      icon: <Analytic />,
      name: 'Phân tích',
      callback: () => navigation.navigate('AnalyticScreen'),
    },
    {
      icon: <Setting />,
      name: 'Cài đặt',
      callback: () => navigation.navigate('Setting'),
    },
  ];

  return (
    <View
      style={{
        flexDirection: 'row',
        height: 106 * scaleH,
        backgroundColor: COLORS.ligherColor,
        borderRadius: 12 * scaleH,
        justifyContent: 'center',
        alignItems: 'center',
      }}>
      {iconArr.map((item, index) => (
        <TouchableOpacity
          onPress={item.callback}
          key={index}
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          {item.icon}
          <Text
            size={16}
            color={COLORS.text}
            marginTop={10 * scaleH}
            font="regular">
            {item.name}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default React.memo(ButtonContainer);
