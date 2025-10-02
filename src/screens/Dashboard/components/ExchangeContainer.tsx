import {View, TouchableOpacity, ImageBackground, Image} from 'react-native';
import React from 'react';
import Text from '../../../components/Text/Text';
import {scaleH} from '../../../utils/dimensions';
import {images} from '../../../constants';
import {RootState} from '../../../store';
import {useSelector} from 'react-redux';
import {COLORS} from '../../../constants/theme';
import Eyes from '../../../components/svg/Eyes';
import Right from '../../../components/svg/Right';
import Down from '../../../components/svg/Down';

type ExchangeProps = {
  setShowConnect: (bl: boolean) => void;
};

const ExchangeContainer: React.FC<ExchangeProps> = ({setShowConnect}) => {
  const apiKey = useSelector((state: RootState) => state.bingx);
  const [dropDown, setDropDown] = React.useState<boolean>(false);

  return (
    <View>
      {apiKey.apiKey == '' ? (
        <ImageBackground
          source={images.wallet_container_empty}
          style={{
            width: '100%',
            height: 210 * scaleH,
            marginVertical: 25 * scaleH,
          }}
          resizeMode="stretch">
          <View style={{marginLeft: 20 * scaleH, marginTop: 50 * scaleH}}>
            <Text font="bold" size={24} color="black">
              Chào mừng{'\n'}bạn đến với{'\n'}iFastbot
            </Text>
            <Text font="medium" size={16} color="black" marginTop={10 * scaleH}>
              Cung cấp bảng điều{'\n'}khiển toàn diện
            </Text>
          </View>
        </ImageBackground>
      ) : (
        <ImageBackground
          source={images.wallet_container}
          style={{
            width: '100%',
            height: 210 * scaleH,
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
            <Text size={16} font="bold" color={'black'}>
              Tổng tài sản
            </Text>
            <TouchableOpacity
              onPress={() => setDropDown(!dropDown)}
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              <Image
                source={images.bingx_icon}
                style={{
                  width: 76 * scaleH,
                  height: 23.75 * scaleH,
                }}
                resizeMode="contain"
              />
              {dropDown ? <Down /> : <Right />}
            </TouchableOpacity>
            {dropDown && (
              <View
                style={{
                  position: 'absolute',
                  backgroundColor: 'white',
                  top: 25 * scaleH,
                  right: 0,
                  borderRadius: 8 * scaleH,
                }}>
                <TouchableOpacity
                  onPress={() => setDropDown(false)}
                  style={{
                    height: 51 * scaleH,
                    width: 110 * scaleH,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}>
                  <Image
                    source={images.bingx_icon}
                    style={{
                      width: 76 * scaleH,
                      height: 23.75 * scaleH,
                    }}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              </View>
            )}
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
                0
              </Text>
              <Text size={14} color="black">
                {'  '}USDT
              </Text>
            </Text>
            <Eyes />
          </View>
          <Text center size={14} color="black">
            = đ0
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignSelf: 'center',
              gap: 24 * scaleH,
              marginTop: 20 * scaleH,
            }}>
            <TouchableOpacity
              style={{
                width: 105 * scaleH,
                height: 32 * scaleH,
                backgroundColor: 'rgba(5, 118, 70, 0.3)',
                borderRadius: 14 * scaleH,
                alignItems: 'center',
                justifyContent: 'center',
                alignSelf: 'center',
              }}>
              <Text size={16} font="medium" color={COLORS.text}>
                Mua crypto
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                width: 105 * scaleH,
                height: 32 * scaleH,
                backgroundColor: 'rgba(5, 118, 70, 0.3)',
                borderRadius: 14 * scaleH,
                alignItems: 'center',
                justifyContent: 'center',
                alignSelf: 'center',
              }}>
              <Text size={16} font="medium" color={COLORS.text}>
                Bán crypto
              </Text>
            </TouchableOpacity>
          </View>
        </ImageBackground>
      )}
    </View>
  );
};

export default React.memo(ExchangeContainer);
