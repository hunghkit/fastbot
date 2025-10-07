import {ScrollView, RefreshControl} from 'react-native';
import React, {useState, memo, useCallback} from 'react';
import LayoutContainer from '../../components/Layout/LayoutContainer';
import ModalConnect from '../../components/ModalConnect/ModalConnect';
import ButtonContainer from './components/ButtonContainer';
import ExchangeContainer from './components/ExchangeContainer';
import TopContainer from './components/TopContainer';
import CurrencyDetail from './components/CurrencyDetail';
import PositionsContainer from './components/PositionsContainer';
import MultiExchangeRefreshIndicator from '../../components/MultiExchangeRefreshIndicator/MultiExchangeRefreshIndicator';
import MultiExchangeRefreshButton from '../../components/MultiExchangeRefreshButton/MultiExchangeRefreshButton';
import AutoRefresh from '../../components/AutoRefresh/AutoRefresh';
import {scaleH} from '../../utils/dimensions';
import StockContainer from './components/StockContainer';
import {useSelector} from 'react-redux';
import {
  selectActiveExchange,
  selectActiveExchanges,
} from '../../store/exchange/selectors';
import {useMultiExchangeData} from '../../hooks/useMultiExchangeData';

const DashboardScreen = ({navigation}: any) => {
  const activeExchange = useSelector(selectActiveExchange);
  const activeExchanges = useSelector(selectActiveExchanges);
  const [showConnect, setShowConnect] = useState<boolean>(false);
  const [referesh, setRefresh] = useState<boolean>(false);

  // Multi-exchange data hook
  const {
    fetchAllData,
    loading: multiExchangeLoading,
    errors: multiExchangeErrors,
  } = useMultiExchangeData();

  const onRefresh = useCallback(async () => {
    setRefresh(true);

    try {
      // Refresh multi-exchange data if there are active exchanges
      if (activeExchanges.length > 0) {
        await fetchAllData();
      }

      // Add a small delay to show refresh animation
      setTimeout(() => {
        setRefresh(false);
      }, 1000);
    } catch (error) {
      console.error('Error refreshing multi-exchange data:', error);
      setRefresh(false);
    }
  }, [activeExchanges.length, fetchAllData]);

  return (
    <>
      <LayoutContainer noBottomSafeArea>
        <TopContainer />
        <AutoRefresh
          interval={30000} // 30 seconds
          enabled={activeExchanges.length > 0}
          onRefresh={() => console.log('Auto refresh completed')}
        />
        <ScrollView
          style={{paddingHorizontal: 16 * scaleH}}
          refreshControl={
            <RefreshControl
              refreshing={referesh}
              onRefresh={onRefresh}
              titleColor={
                activeExchanges.length > 0 ? '#007AFF' : 'transparent'
              }
              tintColor={activeExchanges.length > 0 ? '#007AFF' : 'transparent'}
            />
          }>
          <ExchangeContainer setShowConnect={bl => setShowConnect(bl)} />
          <ButtonContainer setShowConnect={bl => setShowConnect(bl)} />
          <PositionsContainer limit={1} />
          <CurrencyDetail refresh={referesh} />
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
