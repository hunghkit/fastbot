import React, {useState, useCallback} from 'react';
import {View} from 'react-native';
import Text from '../../components/Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import LayoutContainer from '../../components/Layout/LayoutContainer';
import CommonHeader from '../../components/CommonHeader/CommonHeader';
import {TickerList} from '../../components/TickerList';

const MarketScreen: React.FC = () => {
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  return (
    <LayoutContainer noBottomSafeArea>
      <CommonHeader
        title="Thị trường"
        subtitle="Theo dõi giá crypto"
        showReloadButton={true}
        onReloadPress={onRefresh}
        loading={refreshing}
      />
      <View style={{flex: 1}}>
        <TickerList refreshing={refreshing} onRefresh={onRefresh} />
      </View>
    </LayoutContainer>
  );
};

export default MarketScreen;
