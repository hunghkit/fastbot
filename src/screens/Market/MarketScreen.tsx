import React, {useState, useEffect} from 'react';
import {View} from 'react-native';
import Text from '../../components/Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import LayoutContainer from '../../components/Layout/LayoutContainer';
import {useCCXTCurrencyDetail} from '../../store/ccxt/hooks';
import CommonHeader from '../../components/CommonHeader/CommonHeader';
import StockContainer from '../Dashboard/components/StockContainer';

const MarketScreen: React.FC = () => {
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  return (
    <LayoutContainer noBottomSafeArea>
      <CommonHeader
        title="Thị trường"
        subtitle="Theo dõi giá crypto và phân tích RSI"
        showReloadButton={true}
        onReloadPress={onRefresh}
        loading={refreshing}
      />
      <View style={{paddingHorizontal: 16 * scaleH, flex: 1}}>
        <StockContainer referesh={refreshing} />
      </View>
    </LayoutContainer>
  );
};

export default MarketScreen;
