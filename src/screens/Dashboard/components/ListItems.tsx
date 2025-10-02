import {View, Image} from 'react-native';
import React, {useEffect} from 'react';
import {scaleH} from '../../../utils/dimensions';
import {COLORS} from '../../../constants/theme';
import Text from '../../../components/Text/Text';
import {useSelector} from 'react-redux';
import {RootState} from '../../../store';
import {iconurl} from '../../../utils/url';

interface ListProps {
  item: any;
  filter: 'Long' | 'Short' | null;
  longArr?: boolean;
  shortArr?: boolean;
}

const ListItems: React.FC<ListProps> = ({
  item,
  filter,
  longArr = false,
  shortArr = false,
}) => {
  const [cryptoIC, setCryptoIC] = React.useState<string>('');
  const [longShort, setLongShort] = React.useState<'Long' | 'Short' | null>(
    null,
  );

  const settings = useSelector((state: RootState) => state.setting.settings);
  const rsiSettings = useSelector((state: RootState) => state.setting);
  type SettingsKeys = keyof typeof settings;
  const currentSettings = Object.keys(settings).filter(
    key => settings[key as SettingsKeys] === true,
  );

  React.useEffect(() => {
    setCryptoIC(`${iconurl}${item.coin?.symbol.replace('-USDT', '')}.png`);

    if (
      rsiSettings.highRange &&
      rsiSettings.highRange > item.rsi1 &&
      rsiSettings.highRange > item.rsi2
    ) {
      setLongShort('Long');
    } else if (
      rsiSettings.lowRange &&
      rsiSettings.lowRange < item.rsi1 &&
      rsiSettings.lowRange < item.rsi2
    ) {
      setLongShort('Short');
    } else {
      setLongShort(null);
    }
  }, [item, rsiSettings.highRange, rsiSettings.lowRange]);

  return (
    <>
      {filter == longShort && !(longArr || shortArr) && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 12 * scaleH,
            borderBottomColor: COLORS.darkerColor,
            borderBottomWidth: 1,
            justifyContent: 'space-between',
          }}>
          {/* first column */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10 * scaleH,
              width: 158 * scaleH,
            }}>
            {cryptoIC !== '' && (
              <Image
                source={{
                  uri: cryptoIC,
                }}
                style={{width: 32 * scaleH, height: 32 * scaleH}}
              />
            )}
            <View>
              <Text color="white" size={16}>
                {item.coin?.symbol}
              </Text>
              <Text color={COLORS.textDescription} size={12} font="regular">
                KL {(item.coin?.quoteVolume / 1000000).toFixed(2) + 'M'}
              </Text>
            </View>
          </View>
          {/* second column */}
          <View>
            {currentSettings[0] && (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: 54 * scaleH,
                }}>
                <Text size={12} color={COLORS.inputPlaceHolder}>
                  {currentSettings[0]?.toUpperCase()}
                </Text>
                <Text color="white" font={'regular'} size={15}>
                  {Math.round(item.rsi1)}
                </Text>
              </View>
            )}
            {currentSettings[1] && (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  width: 54 * scaleH,
                  justifyContent: 'space-between',
                }}>
                <Text size={12} color={COLORS.inputPlaceHolder}>
                  {currentSettings[1]?.toUpperCase()}
                </Text>
                <Text color="white" font={'regular'} size={15}>
                  {Math.round(item.rsi2)}
                </Text>
              </View>
            )}
          </View>
          {/* long short */}
          <View
            style={{
              width: 64 * scaleH,
              height: 32 * scaleH,
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: 6 * scaleH,
              backgroundColor:
                longShort == 'Long'
                  ? COLORS.buttonColor
                  : longShort == 'Short'
                  ? COLORS.warning
                  : 'transparent',
            }}>
            <Text size={14} font="medium" color="white">
              {longShort}
            </Text>
          </View>
        </View>
      )}
      {filter == null && (longArr || shortArr) && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 12 * scaleH,
            borderBottomColor: COLORS.darkerColor,
            borderBottomWidth: 1,
            justifyContent: 'space-between',
          }}>
          {/* first column */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10 * scaleH,
              width: 158 * scaleH,
            }}>
            {cryptoIC !== '' && (
              <Image
                source={{
                  uri: cryptoIC,
                }}
                style={{width: 32 * scaleH, height: 32 * scaleH}}
              />
            )}
            <View>
              <Text color="white" size={16}>
                {item.coin?.symbol}
              </Text>
              <Text color={COLORS.textDescription} size={12} font="regular">
                KL {(item.coin?.quoteVolume / 1000000).toFixed(2) + 'M'}
              </Text>
            </View>
          </View>
          {/* second column */}
          <View>
            {currentSettings[0] && (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: 54 * scaleH,
                }}>
                <Text size={12} color={COLORS.inputPlaceHolder}>
                  {currentSettings[0]?.toUpperCase()}
                </Text>
                <Text color="white" font={'regular'} size={15}>
                  {Math.round(item.rsi1)}
                </Text>
              </View>
            )}
            {currentSettings[1] && (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  width: 54 * scaleH,
                  justifyContent: 'space-between',
                }}>
                <Text size={12} color={COLORS.inputPlaceHolder}>
                  {currentSettings[1]?.toUpperCase()}
                </Text>
                <Text color="white" font={'regular'} size={15}>
                  {Math.round(item.rsi2)}
                </Text>
              </View>
            )}
          </View>
          {/* long short */}
          <View
            style={{
              width: 64 * scaleH,
              height: 32 * scaleH,
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: 6 * scaleH,
              backgroundColor:
                longShort == 'Long'
                  ? COLORS.buttonColor
                  : longShort == 'Short'
                  ? COLORS.warning
                  : 'transparent',
            }}>
            <Text size={14} font="medium" color="white">
              {longShort}
            </Text>
          </View>
        </View>
      )}
    </>
  );
};

export default ListItems;
