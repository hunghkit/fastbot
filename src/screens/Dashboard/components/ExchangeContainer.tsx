import {View, TouchableOpacity, ImageBackground, Image} from 'react-native';
import React from 'react';
import Text from '../../../components/Text/Text';
import {scaleH} from '../../../utils/dimensions';
import {images} from '../../../constants';
import Eyes from '../../../components/svg/Eyes';
import {useCCXT} from '../../../store/ccxt/hooks';
import Reload from '../../../components/svg/Reload';
import {useSelector} from 'react-redux';
import {
  selectExchanges,
  selectHasActiveExchanges,
  selectActiveExchange,
} from '../../../store/exchange/selectors';
import {useNavigation} from '@react-navigation/native';

type ExchangeProps = {
  setShowConnect: (bl: boolean) => void;
};

const ExchangeContainer: React.FC<ExchangeProps> = ({setShowConnect}) => {
  const [dropDown, setDropDown] = React.useState<boolean>(false);
  const {balance, loading, loadBalance} = useCCXT();
  const usdtBalance = balance?.USDT;
  const navigation = useNavigation();

  // Exchange state from Redux
  const exchanges = useSelector(selectExchanges);
  const hasActiveExchanges = useSelector(selectHasActiveExchanges);
  const activeExchange = useSelector(selectActiveExchange);

  const handleExchangePress = () => {
    if (hasActiveExchanges) {
      // Navigate to Exchange Connected screen
      navigation.navigate('ExchangeConnected' as never);
    } else {
      // Show connect modal
      setShowConnect(true);
    }
  };

  return (
    <View>
      {!usdtBalance?.total ? (
        <TouchableOpacity onPress={handleExchangePress}>
          <ImageBackground
            source={images.wallet_container_empty}
            style={{
              width: '100%',
              height: 150 * scaleH,
              marginVertical: 25 * scaleH,
            }}
            resizeMode="stretch">
            <View style={{marginLeft: 20 * scaleH, marginTop: 50 * scaleH}}>
              <Text font="bold" size={24} color="black">
                Chào mừng{'\n'}bạn đến với{'\n'}iFastbot
              </Text>
              <Text
                font="medium"
                size={16}
                color="black"
                marginTop={10 * scaleH}>
                Cung cấp bảng điều{'\n'}khiển toàn diện
              </Text>
            </View>
          </ImageBackground>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity onPress={handleExchangePress}>
          <ImageBackground
            source={images.wallet_container}
            style={{
              width: '100%',
              height: 150 * scaleH,
              marginVertical: 25 * scaleH,
            }}
            resizeMode="stretch">
            <View
              style={{
                marginTop: 24 * scaleH,
                marginHorizontal: 20 * scaleH,
                justifyContent: 'space-between',
                flexDirection: 'row',
                alignItems: 'center',
                zIndex: 2,
              }}>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <Text
                  size={16}
                  font="bold"
                  color={'black'}
                  style={{marginRight: 5 * scaleH}}>
                  Tổng tài sản
                </Text>
                <Eyes />
              </View>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <TouchableOpacity
                  onPress={() => setDropDown(!dropDown)}
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}>
                  <Image
                    source={images.bitget_logo}
                    style={{
                      width: 76 * scaleH,
                      height: 23.75 * scaleH,
                    }}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => loadBalance()}>
                  <Reload loading={loading} />
                </TouchableOpacity>
              </View>
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 15 * scaleH,
              }}>
              <Text center marginRight={15 * scaleH}>
                <Text font="bold" size={32} color={'black'}>
                  {usdtBalance?.free?.toFixed(2)}
                </Text>
              </Text>
            </View>
            <Text center size={14} color="black">
              /{usdtBalance?.total?.toFixed(2)}
            </Text>

            {/* Exchange Status Indicator */}
            {hasActiveExchanges && (
              <View
                style={{
                  position: 'absolute',
                  bottom: 5 * scaleH,
                  left: 10 * scaleH,
                  backgroundColor: 'rgba(0, 255, 0, 0.2)',
                  borderRadius: 12 * scaleH,
                  paddingHorizontal: 8 * scaleH,
                  paddingVertical: 4 * scaleH,
                }}>
                <Text size={10} color="white" font="bold">
                  {exchanges.length} Connected
                </Text>
              </View>
            )}
          </ImageBackground>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default React.memo(ExchangeContainer);
