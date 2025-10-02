import React from 'react';
import {
  BottomTabBarProps,
  BottomTabNavigationOptions,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import DashboardScreen from '../../screens/Dashboard/DashboardScreen';
import {RootStackParamList} from '../../../@types/navigation';
import BotScreen from '../../screens/Bot/BotScreen';
import HomeIcon from '../../components/svg/Home';
import BotIcon from '../../components/svg/Bot';
import TabButton from '../../components/TabButton/TabButton';
import {scaleH} from '../../utils/dimensions';
import ListIcon from '../../components/svg/List';
import ListScreen from '../../screens/List/ListScreen';
import HomeFocus from '../../components/svg/HomeFocus';
import BotFocus from '../../components/svg/BotFocus';
import ListFocus from '../../components/svg/ListFocus';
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
    icon: <HomeIcon />,
    component: DashboardScreen,
    iconFocus: <HomeFocus />,
  },
  {
    name: 'Bot',
    icon: <BotIcon />,
    component: BotScreen,
    iconFocus: <BotFocus />,
  },
  {
    name: 'List',
    icon: <ListIcon />,
    component: ListScreen,
    iconFocus: <ListFocus />,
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
