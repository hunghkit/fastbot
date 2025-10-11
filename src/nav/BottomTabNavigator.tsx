import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {View, StyleSheet} from 'react-native';
import Text from '../components/Text/Text';
import {COLORS} from '../constants/theme';
import {scaleH, scaleW} from '../utils/dimensions';
import {Icon} from '../components/Icon';

// Import screens
import Home from '../nav/Home.tsx/Home';
import MarketScreen from '../screens/Market/MarketScreen';
import TradingScreen from '../screens/Trading/TradingScreen';
import SettingsScreen from '../screens/Settings/SettingsScreen';
import BotScreen from '../screens/Bot/BotScreen';

const Tab = createBottomTabNavigator();

// Custom Tab Icon Component
const TabIcon: React.FC<{
  name: string;
  focused: boolean;
  label: string;
}> = ({name, focused, label}) => {
  const getIconName = (): any => {
    switch (name) {
      case 'Home':
        return 'home';
      case 'Market':
        return 'trending-up';
      case 'Bot':
        return 'activity';
      case 'Trading':
        return 'bar-chart-3';
      case 'Settings':
        return 'settings';
      default:
        return 'home';
    }
  };

  const getIconSize = (): number => {
    return name === 'Bot' ? 28 : 24;
  };

  const getIconStyle = () => {
    return {
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    };
  };

  return (
    <View style={getIconStyle()}>
      <Icon
        name={getIconName()}
        size={getIconSize()}
        color={focused ? COLORS.text : COLORS.textDescription}
        strokeWidth={name === 'Bot' ? 2.5 : 2}
      />
    </View>
  );
};

const BottomTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.darkerColor,
          borderTopColor: COLORS.inputPlaceHolder,
          borderTopWidth: 1,
          height: 85 * scaleH,
          paddingBottom: 20 * scaleH,
          paddingTop: 8 * scaleH,
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: -2,
          },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 8,
        },
        tabBarActiveTintColor: COLORS.buttonColor,
        tabBarInactiveTintColor: COLORS.textDescription,
        tabBarLabelStyle: {
          fontSize: 12 * scaleH,
          fontWeight: '500',
          marginTop: 4 * scaleH,
        },
        tabBarIcon: ({focused}) => (
          <TabIcon name={route.name} focused={focused} label={route.name} />
        ),
      })}>
      <Tab.Screen
        name="Home"
        component={Home}
        options={{
          tabBarLabel: 'Trang chủ',
        }}
      />
      <Tab.Screen
        name="Market"
        component={MarketScreen}
        options={{
          tabBarLabel: 'Thị trường',
        }}
      />
      <Tab.Screen
        name="Bot"
        component={BotScreen}
        options={{
          tabBarLabel: 'Bot',
          tabBarLabelStyle: {
            fontSize: 12 * scaleH,
            fontWeight: '600',
            marginTop: 6 * scaleH,
            color: COLORS.buttonColor,
          },
        }}
      />
      <Tab.Screen
        name="Trading"
        component={TradingScreen}
        options={{
          tabBarLabel: 'Giao dịch',
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Cài đặt',
        }}
      />
    </Tab.Navigator>
  );
};

export default BottomTabNavigator;
