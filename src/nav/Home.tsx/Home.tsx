import React from 'react';
import {
  BottomTabBarProps,
  BottomTabNavigationOptions,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import DashboardScreen from '../../screens/Dashboard/DashboardScreen';
import {RootStackParamList} from '../../../@types/navigation';
import BotScreen from '../../screens/Bot/BotScreen';
import TabButton from '../../components/TabButton/TabButton';
import {scaleH} from '../../utils/dimensions';
import ListScreen from '../../screens/List/ListScreen';
import {Icon} from '../../components/Icon';
import {COLORS} from '../../constants/theme';
import TouchID from 'react-native-touch-id';
import {useDispatch} from 'react-redux';
import {loggedHandle} from '../../store/login';

const Tab = createBottomTabNavigator();
const optionNavigator: BottomTabNavigationOptions = {
  headerShown: false,
  tabBarStyle: {
    backgroundColor: 'black',
    height: 84 * scaleH,
    alignItems: 'center',
    flexDirection: 'row',
    borderTopWidth: 0,
    display: 'none',
  },
};

const TabArr = [
  {
    name: 'Dashboard',
    icon: <Icon name="home" size={24} color={COLORS.textDescription} />,
    component: DashboardScreen,
    iconFocus: <Icon name="home" size={24} color={COLORS.buttonColor} />,
  },
  {
    name: 'Bot',
    icon: <Icon name="activity" size={24} color={COLORS.textDescription} />,
    component: BotScreen,
    iconFocus: <Icon name="activity" size={24} color={COLORS.buttonColor} />,
  },
  {
    name: 'List',
    icon: <Icon name="list" size={24} color={COLORS.textDescription} />,
    component: ListScreen,
    iconFocus: <Icon name="list" size={24} color={COLORS.buttonColor} />,
  },
];

const Home = () => {
  const dispatch = useDispatch();

  React.useEffect(() => {
    dispatch(loggedHandle({logged: 1}));
  }, []);
  return (
    <Tab.Navigator initialRouteName="Dashboard" screenOptions={optionNavigator}>
      {TabArr.map((item, index) => (
        <Tab.Screen
          key={index}
          name={item.name}
          component={item.component}
          options={{
            tabBarShowLabel: false,
            tabBarButton: props => <TabButton {...props} item={item} />,
          }}
        />
      ))}
    </Tab.Navigator>
  );
};

export default Home;
