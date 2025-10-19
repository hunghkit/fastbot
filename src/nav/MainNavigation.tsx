import {StatusBar} from 'react-native';
import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {
  StackNavigationOptions,
  createStackNavigator,
  TransitionPresets,
} from '@react-navigation/stack';
import {RootStackParamList} from '../../@types/navigation';
import SplashScreen from '../screens/Splash/SplashScreen';
import LoginScreen from '../screens/Login/LoginScreen';
import RegisterScreen from '../screens/Register/RegisterScreen';
import EmailVerifyScreen from '../screens/EmailVerify/EmailVerifyScreen';
import ResetPassword from '../screens/ResetPassword/ResetPassword';
import SendEmailScreen from '../screens/ResetPassword/SendEmailScreen';
import BotSettingsScreen from '../screens/BotSettings/BotSettingsScreen';
import OnboardScreen from '../screens/Onboard/OnboardScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';
import LockScreen from '../screens/Lock/LockScreen';
import CurrencyDetailScreen from '../screens/CurrencyDetail/CurrencyDetailScreen';
import AllPositionsScreen from '../screens/AllPositions/AllPositionsScreen';
import AllOrdersScreen from '../screens/AllOrders/AllOrdersScreen';
import BotDetailScreen from '../screens/BotDetail/BotDetailScreen';
import BottomTabNavigator from './BottomTabNavigator';
import ExchangeConnectedScreen from '../screens/ExchangeConnected/ExchangeConnectedScreen';
import ExchangeDataDetailScreen from '../screens/ExchangeDataDetail/ExchangeDataDetailScreen';
import AnalyticScreen from '../screens/Analytic/AnalyticScreen';

const optionNavigator: StackNavigationOptions = {
  headerShown: false,
  animationEnabled: true,
  ...TransitionPresets.SlideFromRightIOS,
};

const MainStack = createStackNavigator<RootStackParamList>();

const MainNavigation = () => {
  return (
    <NavigationContainer>
      <StatusBar
        backgroundColor="transparent"
        translucent
        barStyle={'light-content'}
      />
      <MainStack.Navigator
        screenOptions={optionNavigator}
        initialRouteName="Splash">
        <MainStack.Screen name="Splash" component={SplashScreen} />
        <MainStack.Screen
          name="Onboard"
          component={OnboardScreen}
          options={{
            animationEnabled: true,
            ...TransitionPresets.ModalFadeTransition,
          }}
        />
        <MainStack.Screen name="Login" component={LoginScreen} />
        <MainStack.Screen name="MainTabs" component={BottomTabNavigator} />
        <MainStack.Screen
          name="CurrencyDetailScreen"
          component={CurrencyDetailScreen}
        />
        <MainStack.Screen name="AnalyticScreen" component={AnalyticScreen} />

        <MainStack.Screen
          name="ExchangeConnected"
          component={ExchangeConnectedScreen}
        />
        <MainStack.Screen
          name="ExchangeDataDetail"
          component={ExchangeDataDetailScreen}
        />
        <MainStack.Screen name="Register" component={RegisterScreen} />
        <MainStack.Screen name="EmailOtpVerify" component={EmailVerifyScreen} />
        <MainStack.Screen name="ResetPassword" component={ResetPassword} />
        <MainStack.Screen name="SendEmail" component={SendEmailScreen} />
        <MainStack.Screen name="Lock" component={LockScreen} />
        <MainStack.Screen
          name="Setting"
          component={BotSettingsScreen}
          options={{
            gestureEnabled: false,
          }}
        />
        <MainStack.Screen
          name="Profile"
          component={ProfileScreen}
          options={{
            gestureDirection: 'horizontal-inverted',
          }}
        />
        <MainStack.Screen name="AllPositions" component={AllPositionsScreen} />
        <MainStack.Screen name="AllOrders" component={AllOrdersScreen} />
        <MainStack.Screen name="BotDetail" component={BotDetailScreen} />
      </MainStack.Navigator>
    </NavigationContainer>
  );
};

export default MainNavigation;
