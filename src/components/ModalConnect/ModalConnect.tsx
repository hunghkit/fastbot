import React, {memo, useEffect, useState, useCallback, useMemo} from 'react';
import {
  View,
  Image,
  TouchableOpacity,
  StyleSheet,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import BottomSheet, {
  BottomSheetView,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import {useDispatch} from 'react-redux';
import {Controller, useForm} from 'react-hook-form';
import {scaleH} from '../../utils/dimensions';
import {images} from '../../constants';
import Text from '../Text/Text';
import {COLORS} from '../../constants/theme';
import {loginArr} from '../../data';
import {storeDataAuth} from '../../store/bingxApi';
import {modalConfig} from '../../store/modal';
import ArrowLeft from '../svg/ArrowLeft';
import Close from '../svg/Close';
import BottomSheetInput from '../Input/BottomSheetInput';
import {useNavigation} from '@react-navigation/native';

interface ModalItems {
  showConnect: boolean;
  setShowConnect: (value: boolean) => void;
}

const ModalConnect = memo((props: ModalItems) => {
  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm({
    defaultValues: {
      name: '',
      api: '',
      apiSecret: '',
    },
    mode: 'onChange',
  });
  const [selectFlatform, setSelectFlatform] = useState<string | null>(null);
  const [keyboardShow, setKeyBoardShow] = useState<boolean>(false);
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const translateXInput = useSharedValue(1000);
  const translateX = useSharedValue(0);
  const snapPoints = React.useMemo(() => [890 * scaleH], []);
  const sheetRef = React.useRef<BottomSheet>(null);

  const animatedStyleInput = useAnimatedStyle(() => {
    return {
      transform: [{translateX: translateXInput.value * scaleH}],
    };
  });

  useEffect(() => {
    if (props.showConnect == true) {
      sheetRef.current?.expand();
    }
  }, [props.showConnect]);

  const onSubmit = (data: any) => {
    if (data.api == '123') {
      dispatch(
        modalConfig({
          text1: `Kết nối sàn giao dịch${'\n'}thành công`,
          visible: true,
        }),
      );
      dispatch(
        storeDataAuth({
          apiKey: data.api,
          apiSecretKey: data.apiSecret,
        }),
      );
    }
    setSelectFlatform(null);
    sheetRef.current?.forceClose();
  };

  const handleSelect = useCallback((item: any) => {
    setSelectFlatform(item.name);
    translateXInput.value = withTiming(0, {duration: 500});
    translateX.value = withTiming(-1000, {duration: 500});
  }, []);

  const handleCancel = useCallback(() => {
    sheetRef.current?.close();
    setSelectFlatform(null);
    props.setShowConnect(false);
    translateXInput.value = withTiming(1000, {duration: 500});
    translateX.value = withTiming(0, {duration: 500});
  }, []);

  useEffect(() => {
    Keyboard.addListener('keyboardDidHide', () => setKeyBoardShow(false));
    Keyboard.addListener('keyboardDidShow', () => setKeyBoardShow(true));
  }, []);

  const handleBlur = useMemo(() => {
    !keyboardShow && sheetRef.current?.snapToIndex(0);
  }, [keyboardShow]);

  const handleBack = () => {
    setSelectFlatform(null);
    translateXInput.value = withTiming(1000, {duration: 500});
    translateX.value = withTiming(0, {duration: 500});
  };

  return (
    <BottomSheet
      backdropComponent={() => {
        if (props.showConnect) {
          return (
            <View
              style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                backgroundColor: 'rgba(0,0,0,0.8)',
              }}
            />
          );
        }
      }}
      ref={sheetRef}
      index={-1}
      snapPoints={snapPoints}
      animationConfigs={{duration: 400}}
      enablePanDownToClose
      handleIndicatorStyle={{display: 'none'}}
      backgroundStyle={{backgroundColor: 'transparent'}}
      keyboardBehavior="extend"
      onClose={handleCancel}>
      <BottomSheetView style={{flex: 1}}>
        <Image
          source={images.modalBG}
          style={{width: '100%', height: '100%', position: 'absolute'}}
          resizeMode="stretch"
        />
        <TouchableWithoutFeedback
          style={{flex: 1}}
          onPress={() => Keyboard.dismiss()}>
          <View
            style={{
              flex: 1,
              marginHorizontal: 20 * scaleH,
            }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: 40 * scaleH,
                marginBottom: 30 * scaleH,
                gap: 15 * scaleH,
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  width: '100%',
                }}>
                <TouchableOpacity
                  onPress={handleBack}
                  style={{
                    gap: 15 * scaleH,
                    flexDirection: 'row',
                  }}>
                  {selectFlatform && (
                    <>
                      <ArrowLeft />
                      <Text color="white" size={16}>
                        Chọn sàn khác
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
                <TouchableOpacity onPress={handleCancel}>
                  <Close />
                </TouchableOpacity>
              </View>
            </View>
            {/* top progress */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}>
              <Text color={COLORS.buttonDisable} size={12} font="bold">
                Chọn sàn
              </Text>
              <Text color={COLORS.buttonDisable} size={12} font="bold">
                Liên kết sàn giao dịch
              </Text>
              <Text color={COLORS.buttonDisable} size={12} font="bold">
                Hoàn thành
              </Text>
            </View>
            <Image
              source={
                selectFlatform != null ? images.progress_2 : images.progress_1
              }
              style={{
                width: '100%',
                marginTop: 10 * scaleH,
              }}
              resizeMode="contain"
            />
            <Text marginVertical={16 * scaleH}>
              <Text
                font="bold"
                color="white"
                size={24}
                marginVertical={24 * scaleH}>
                {selectFlatform ? 'Kết nối với ' : 'Lựa chọn sàn giao dịch'}
              </Text>
              <Text
                font="bold"
                color={COLORS.primaryColor}
                size={24}
                marginVertical={24 * scaleH}>
                {selectFlatform}
              </Text>
            </Text>
            <Text>
              <Text color={COLORS.primaryColor} font="bold">
                iFastBot
              </Text>
              <Text color={COLORS.textDescription} font="regular">
                {' '}
                sẽ không có quyền truy cập để chuyển hoặc rút tài sản của bạn.
                Mỗi giao dịch sẽ kết nối với các khóa API được mã hóa.
              </Text>
            </Text>
            {/* login platform */}
            {selectFlatform == null ? (
              <Animated.View
                style={[
                  {
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    marginTop: 24 * scaleH,
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    rowGap: 15 * scaleH,
                    transform: [{translateX: translateX}],
                  },
                ]}>
                {loginArr.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => item.enable && handleSelect(item)}>
                    <Image
                      source={item.image}
                      style={{
                        width: 123 * scaleH,
                        height: 50 * scaleH,
                      }}
                    />
                    {!item.enable && (
                      <View style={styles.overlay}>
                        <Image
                          source={images.commingsoon}
                          style={{
                            width: 73 * scaleH,
                            height: 14 * scaleH,
                            bottom: 0,
                            position: 'absolute',
                            right: 0,
                          }}
                        />
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </Animated.View>
            ) : (
              <Animated.ScrollView style={animatedStyleInput}>
                {/* input field */}
                <BottomSheetInput
                  label="Name"
                  placeholder="Name"
                  name="name"
                  errors={errors}
                  control={control}
                  onBlur={() => handleBlur}
                  marginTop={24 * scaleH}
                />
                <BottomSheetInput
                  label="API Key"
                  placeholder="API Key"
                  name="api"
                  errors={errors}
                  control={control}
                  onBlur={() => handleBlur}
                  marginTop={errors.name ? 4 * scaleH : 24 * scaleH}
                />
                <BottomSheetInput
                  label="API Secret"
                  placeholder="API Secret"
                  name="apiSecret"
                  errors={errors}
                  control={control}
                  onBlur={() => handleBlur}
                  marginTop={errors.api ? 4 * scaleH : 24 * scaleH}
                />
                <TouchableOpacity
                  style={[
                    styles.button,
                    {
                      marginTop: errors.apiSecret ? 5 * scaleH : 24 * scaleH,
                    },
                  ]}
                  onPress={handleSubmit(onSubmit)}>
                  <Text color={'black'} center>
                    Kết nối sàn giao dịch
                  </Text>
                </TouchableOpacity>
              </Animated.ScrollView>
            )}
          </View>
        </TouchableWithoutFeedback>
      </BottomSheetView>
    </BottomSheet>
  );
});

export default React.memo(ModalConnect);

const styles = StyleSheet.create({
  input: {
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 10 * scaleH,
    color: 'white',
    backgroundColor: COLORS.darkerColor,
    paddingHorizontal: 20 * scaleH,
    fontSize: 16 * scaleH,
    height: 50 * scaleH,
  },
  button: {
    height: 53 * scaleH,
    width: '100%',
    backgroundColor: COLORS.primaryColor,
    borderRadius: 10 * scaleH,
    justifyContent: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
});
