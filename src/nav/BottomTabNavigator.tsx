import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {View} from 'react-native';
import Text from '../components/Text/Text';
import {COLORS} from '../constants/theme';
import {scaleH} from '../utils/dimensions';

// Import screens
import Home from '../nav/Home.tsx/Home';
import MarketScreen from '../screens/Market/MarketScreen';
import TradingScreen from '../screens/Trading/TradingScreen';
import SettingsScreen from '../screens/Settings/SettingsScreen';

const Tab = createBottomTabNavigator();

// Custom Tab Icon Component
const TabIcon: React.FC<{
  name: string;
  focused: boolean;
  label: string;
}> = ({name, focused, label}) => {
  const getIcon = () => {
    switch (name) {
      case 'Home':
        return '🏠';
      case 'Market':
        return '📈';
      case 'Trading':
        return '💼';
      case 'Settings':
        return '⚙️';
      default:
        return '📱';
    }
  };

  return (
    <View style={{alignItems: 'center', justifyContent: 'center'}}>
      <Text
        size={20}
        color={focused ? COLORS.buttonColor : COLORS.textDescription}>
        {getIcon()}
      </Text>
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
          height: 80 * scaleH,
          paddingBottom: 24 * scaleH,
        },
        tabBarActiveTintColor: COLORS.buttonColor,
        tabBarInactiveTintColor: COLORS.textDescription,
        tabBarIcon: ({focused}) => (
          <TabIcon name={route.name} focused={focused} label={route.name} />
        ),
      })}>
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Market" component={MarketScreen} />
      <Tab.Screen name="Trading" component={TradingScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
};

export default BottomTabNavigator;
