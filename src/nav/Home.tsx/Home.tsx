import React from 'react';
import DashboardScreen from '../../screens/Dashboard/DashboardScreen';
import {useDispatch} from 'react-redux';
import {loggedHandle} from '../../store/login';

const Home = () => {
  const dispatch = useDispatch();

  React.useEffect(() => {
    dispatch(loggedHandle({logged: 1}));
  }, []);

  return <DashboardScreen />;
};

export default Home;
