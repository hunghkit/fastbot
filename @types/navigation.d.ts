import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type {StackScreenProps} from '@react-navigation/stack';

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
  MainTabs: undefined;
  Dashboard: undefined;
  Bot: undefined;
  BotDetail: {botId: string};
  EmailOtpVerify: {email: string};
  ResetPassword: {email: string};
  SendEmail: undefined;
  Setting: undefined;
  Onboard: undefined;
  Profile: undefined;
  Lock: undefined;
  AllPositions: undefined;
  AllOrders: undefined;
  CurrencyDetailScreen: {symbol: string};
  ExchangeConnected: undefined;
  AnalyticScreen?: {symbol?: string};
  ExchangeDataDetail: {dataType: 'balance' | 'positions' | 'orders'};
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  StackScreenProps<RootStackParamList, T>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
