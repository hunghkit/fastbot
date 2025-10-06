import {ScrollView, RefreshControl} from 'react-native';
import React, {useState, memo} from 'react';
import LayoutContainer from '../../components/Layout/LayoutContainer';
import ModalConnect from '../../components/ModalConnect/ModalConnect';
import ButtonContainer from './components/ButtonContainer';
import ExchangeContainer from './components/ExchangeContainer';
import TopContainer from './components/TopContainer';
import CurrencyDetail from './components/CurrencyDetail';
import PositionsContainer from './components/PositionsContainer';
import {scaleH} from '../../utils/dimensions';
import StockContainer from './components/StockContainer';
import {useSelector} from 'react-redux';
import {selectActiveExchange} from '../../store/exchange/selectors';

const DashboardScreen = ({navigation}: any) => {
  const activeExchange = useSelector(selectActiveExchange);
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
      <LayoutContainer noBottomSafeArea>
        <TopContainer />
        <ScrollView
          bounces={false}
          style={{paddingHorizontal: 16 * scaleH}}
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
          <CurrencyDetail refresh={referesh} />
          {!!activeExchange && <PositionsContainer refresh={referesh} />}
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
