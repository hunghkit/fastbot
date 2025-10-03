import {ScrollView, RefreshControl} from 'react-native';
import React, {useState, memo} from 'react';
import LayoutContainer from '../../components/Layout/LayoutContainer';
import ModalConnect from '../../components/ModalConnect/ModalConnect';
import ButtonContainer from './components/ButtonContainer';
import StockContainer from './components/StockContainer';
import ExchangeContainer from './components/ExchangeContainer';
import TopContainer from './components/TopContainer';
import PositionsContainerDemo from './components/PositionsContainerDemo';
import CurrencyDetailDemo from './components/CurrencyDetailDemo';

const DashboardScreen = ({navigation}: any) => {
  const [showConnect, setShowConnect] = useState<boolean>(false);
  const [referesh, setRefresh] = useState<boolean>(false);

  const onRefresh = React.useCallback(() => {
    setRefresh(true);
    setTimeout(() => {
      setRefresh(false);
    }, 1000);
  }, []);

  return (
    <>
      <LayoutContainer>
        <TopContainer />
        <ScrollView
          bounces={false}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              colors={['transparent']}
              style={{backgroundColor: 'transparent', display: 'none'}}
              progressBackgroundColor="transparent"
              refreshing={referesh}
              onRefresh={onRefresh}
              progressViewOffset={-200}
              title=" "
              titleColor="transparent"
              tintColor="transparent"
            />
          }>
          <ExchangeContainer setShowConnect={bl => setShowConnect(bl)} />
          <ButtonContainer setShowConnect={bl => setShowConnect(bl)} />
          <CurrencyDetailDemo refresh={referesh} navigation={navigation} />
          <PositionsContainerDemo refresh={referesh} />
          <StockContainer referesh={referesh} />
        </ScrollView>
      </LayoutContainer>
      <ModalConnect
        showConnect={showConnect}
        setShowConnect={value => setShowConnect(value)}
      />
    </>
  );
};

export default memo(DashboardScreen);
