import {
  View,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Image,
} from 'react-native';
import React, {useState, useEffect} from 'react';
import Animated, {useSharedValue, withSpring} from 'react-native-reanimated';
import {useSelector} from 'react-redux';
import Text from '../../../components/Text/Text';
import {COLORS} from '../../../constants/theme';
import {scaleH} from '../../../utils/dimensions';
import ListItems from './ListItems';
import {useGetTickerQuery} from '../../../services/modules/ticker';
import {RootState} from '../../../store';
import {useLazyGetCoinRSIQuery} from '../../../services/modules/bingx';
import {calculateRSI} from '../../../utils/rsi';
import Reload from '../../../components/svg/Reload';
import {images} from '../../../constants';

type StockProps = {referesh: boolean};

const StockContainer: React.FC<StockProps> = ({referesh}) => {
  const [currentTab, setCurrentTab] = useState<'all' | 'fav'>('all');
  const [filter, setFilter] = useState<'Long' | 'Short' | null>('Long');
  const {data, isLoading, isSuccess, refetch, isFetching} = useGetTickerQuery(
    {},
  );
  const favListTrans = useSharedValue(1000);
  const listTransX = useSharedValue(0);
  const listTransY = useSharedValue(0);
  const settings = useSelector((state: RootState) => state.setting.settings);
  const rangeSettings = useSelector((state: RootState) => state.setting);
  const [coinAndRsiData, setCoinAndRsiData] = useState<any[]>([]);
  const [currentDataLength, setCurrentDataLength] = useState<number>(0);
  const [arrRsiLong, setArrRsiLong] = useState<any[]>([]);
  const [arrRsiShort, setArrRsiShort] = useState<any[]>([]);
  const [getCoin] = useLazyGetCoinRSIQuery();
  type SettingsKeys = keyof typeof settings;
  const currentSettings = Object.keys(settings).filter(
    key => settings[key as SettingsKeys] === true,
  );
  const handleFilter = React.useCallback(
    (fil: 'Long' | 'Short' | null) => {
      if (filter == fil) {
        setFilter(null);
      } else {
        setFilter(fil);
      }
    },
    [filter],
  );

  const handleSwitchTab = React.useCallback(
    (tab: 'all' | 'fav') => {
      if (tab == 'fav') {
        listTransX.value = withSpring(-1000 * scaleH, {mass: 0.1});
        favListTrans.value = withSpring(0 * scaleH, {mass: 0.1});
      }
      if (tab == 'all') {
        listTransX.value = withSpring(0, {mass: 0.1});
        favListTrans.value = withSpring(1000 * scaleH, {mass: 0.1});
      }
      setCurrentTab(tab);
      setFilter(null);
    },

    [currentTab],
  );

  useEffect(() => {
    if (data && isSuccess) {
      const dataArray = (data.data as any).slice(0, 50);
      const promises = dataArray.map(async (item: any) => {
        const coin = item;
        const rsiData: any = {};

        try {
          const rsiData1 = await getCoin({
            interval:
              currentSettings[0] == 'm5'
                ? '5m'
                : currentSettings[0] == 'm10'
                ? '10m'
                : currentSettings[0] == 'm30'
                ? '30m'
                : currentSettings[0] == 'h1'
                ? '1h'
                : currentSettings[0] == 'h4'
                ? '4h'
                : currentSettings[0] == 'd1'
                ? '1d'
                : '4h',
            limit: `${rangeSettings.rsi}`,
            symbol: `${item.symbol}`,
          });
          rsiData.rsi1 =
            rsiData1?.data &&
            calculateRSI(
              (rsiData1?.data.data as any).map((entry: any) =>
                parseFloat(entry.close),
              ),
            );
        } catch (error) {}

        try {
          const rsiData2 = await getCoin({
            interval:
              currentSettings[1] == 'm5'
                ? '5m'
                : currentSettings[1] == 'm10'
                ? '10m'
                : currentSettings[1] == 'm30'
                ? '30m'
                : currentSettings[1] == 'h1'
                ? '1h'
                : currentSettings[1] == 'h4'
                ? '4h'
                : currentSettings[1] == 'd1'
                ? '1d'
                : '4h',
            limit: `${rangeSettings.rsi}`,
            symbol: `${item.symbol}`,
          });
          rsiData.rsi2 =
            rsiData2?.data &&
            calculateRSI(
              (rsiData2?.data.data as any).map((entry: any) =>
                parseFloat(entry.close),
              ),
            );
        } catch (error) {}

        const combinedData = {coin, ...rsiData};
        return combinedData;
      });

      Promise.all(promises)
        .then(combinedData => {
          setCoinAndRsiData(combinedData);
        })
        .catch(error => {});
    }
  }, [data, isSuccess]);

  useEffect(() => {
    if (coinAndRsiData.length !== 0) {
      setArrRsiLong(
        coinAndRsiData.filter(
          i =>
            i.rsi1 < 50 &&
            i.rsi2 < 50 &&
            !(
              rangeSettings.highRange &&
              rangeSettings.highRange > i.rsi1 &&
              rangeSettings.highRange > i.rsi2
            ),
        ),
      );
      setArrRsiShort(
        coinAndRsiData.filter(
          i =>
            i.rsi1 > 50 &&
            i.rsi2 > 50 &&
            !(
              rangeSettings.lowRange &&
              rangeSettings.lowRange < i.rsi1 &&
              rangeSettings.lowRange < i.rsi2
            ),
        ),
      );
      if (filter == 'Long') {
        setCurrentDataLength(
          10 -
            coinAndRsiData.filter(
              i =>
                rangeSettings.highRange &&
                rangeSettings.highRange > i.rsi1 &&
                rangeSettings.highRange > i.rsi2,
            ).length,
        );
      } else if (filter == 'Short') {
        setCurrentDataLength(
          10 -
            coinAndRsiData.filter(
              i =>
                rangeSettings.lowRange &&
                rangeSettings.lowRange < i.rsi1 &&
                rangeSettings.lowRange < i.rsi2,
            ).length,
        );
      }
    }
  }, [coinAndRsiData, filter]);

  return (
    <View style={{flex: 1}}>
      {/* tab button */}
      <View style={{flexDirection: 'row'}}>
        <Text
          color={currentTab == 'all' ? 'white' : COLORS.inputPlaceHolder}
          marginTop={20 * scaleH}
          size={16}
          font="bold"
          onPress={() => handleSwitchTab('all')}>
          Tất cả
        </Text>
        <Text
          color={currentTab == 'fav' ? 'white' : COLORS.inputPlaceHolder}
          marginLeft={25 * scaleH}
          marginTop={20 * scaleH}
          size={16}
          font="bold"
          onPress={() => handleSwitchTab('fav')}>
          Danh sách yêu thích
        </Text>
      </View>
      {/* long short container */}
      <View
        style={{
          flexDirection: 'row',
          marginVertical: 20 * scaleH,
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
        <View style={{flexDirection: 'row', gap: 10 * scaleH}}>
          <TouchableOpacity
            onPress={() => handleFilter('Long')}
            style={{
              width: 62 * scaleH,
              height: 32 * scaleH,
              backgroundColor:
                filter == 'Long' ? COLORS.buttonColor : COLORS.darkerColor,
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: 6 * scaleH,
            }}>
            <Text color="white" size={14} font="medium">
              Long
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{
              width: 62 * scaleH,
              height: 32 * scaleH,
              backgroundColor:
                filter == 'Short' ? COLORS.warning : COLORS.darkerColor,
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: 6 * scaleH,
            }}
            onPress={() => handleFilter('Short')}>
            <Text color="white" size={14} font="medium">
              Short
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={() => refetch()}>
          <Reload />
        </TouchableOpacity>
      </View>
      {/* list header */}
      {(isFetching || referesh) && (
        <Image
          source={images.fastbot_logo}
          style={{
            width: 70 * scaleH,
            height: 12 * scaleH,
            alignSelf: 'center',
            marginVertical: 24 * scaleH,
          }}
        />
      )}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          borderBottomWidth: 1,
          borderBottomColor: COLORS.darkerColor,
          paddingBottom: 10 * scaleH,
        }}>
        <View
          style={{
            width: 102 * scaleH,
          }}>
          <Text color={COLORS.textDescription} size={12} font="regular">
            Tên/KL
          </Text>
        </View>
        {currentSettings[0] && (
          <Text color={COLORS.textDescription} size={12} font="regular">
            RSI
          </Text>
        )}
        <Text color={COLORS.textDescription} size={12} font="regular">
          Tín hiệu
        </Text>
      </View>
      <ScrollView style={{paddingBottom: 20 * scaleH}}>
        {/* list */}
        {coinAndRsiData.length === 0 ? (
          <ActivityIndicator style={{marginTop: 100 * scaleH}} size="large" />
        ) : (
          <>
            {currentTab == 'all' ? (
              <>
                <Animated.FlatList
                  style={{
                    transform: [
                      {translateX: listTransX},
                      {translateY: listTransY},
                    ],
                  }}
                  data={coinAndRsiData}
                  renderItem={({item}: {item: any}) => (
                    <ListItems item={item} filter={filter} />
                  )}
                  keyExtractor={(_, index) => index.toString()}
                  scrollEnabled={false}
                  showsVerticalScrollIndicator={false}
                  initialNumToRender={10}
                  maxToRenderPerBatch={10}
                />
                {filter === 'Long' && (
                  <Animated.FlatList
                    style={{
                      transform: [
                        {translateX: listTransX},
                        {translateY: listTransY},
                      ],
                    }}
                    data={arrRsiLong
                      .sort((a, b) => a.rsi1 - b.rsi1 || a.rsi2 - b.rsi2)
                      .slice(0, currentDataLength)}
                    renderItem={({item}: {item: any}) => (
                      <ListItems longArr item={item} filter={null} />
                    )}
                    keyExtractor={(_, index) => index.toString()}
                    scrollEnabled={false}
                    showsVerticalScrollIndicator={false}
                    initialNumToRender={10}
                    maxToRenderPerBatch={10}
                  />
                )}
                {filter === 'Short' && (
                  <Animated.FlatList
                    style={{
                      transform: [
                        {translateX: listTransX},
                        {translateY: listTransY},
                      ],
                    }}
                    data={arrRsiShort
                      .sort((a, b) => b.rsi1 - a.rsi1 || b.rsi2 - a.rsi2)
                      .slice(0, currentDataLength)}
                    renderItem={({item}: {item: any}) => (
                      <ListItems shortArr item={item} filter={null} />
                    )}
                    keyExtractor={(_, index) => index.toString()}
                    scrollEnabled={false}
                    showsVerticalScrollIndicator={false}
                    initialNumToRender={10}
                    maxToRenderPerBatch={10}
                  />
                )}
              </>
            ) : (
              <Animated.FlatList
                style={{transform: [{translateX: favListTrans}]}}
                data={coinAndRsiData.slice(0, 2)}
                renderItem={({item}: {item: any}) => (
                  <ListItems item={item} filter={filter} />
                )}
                keyExtractor={(_, index) => index.toString()}
                scrollEnabled={false}
                showsVerticalScrollIndicator={false}
                initialNumToRender={10}
                maxToRenderPerBatch={10}
              />
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
};

export default StockContainer;
