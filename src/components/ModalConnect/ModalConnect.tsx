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
import BottomSheet, {BottomSheetView} from '@gorhom/bottom-sheet';
import {useDispatch} from 'react-redux';
import {Controller, useForm} from 'react-hook-form';
import {scaleH} from '../../utils/dimensions';
import {images} from '../../constants';
import Text from '../Text/Text';
import {COLORS} from '../../constants/theme';
import {loginArr} from '../../data';
import {modalConfig} from '../../store/modal';
import {useExchangeConnection} from '../../hooks/useExchangeConnection';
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
      exchangeKey: '',
      password: '',
      api: '',
      apiSecret: '',
    },
    mode: 'onChange',
  });
  const [selectFlatform, setSelectFlatform] = useState<string | null>(null);
  const [keyboardShow, setKeyBoardShow] = useState<boolean>(false);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const dispatch = useDispatch();
  const {connectExchange, isValidating} = useExchangeConnection();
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

  const onSubmit = async (data: any) => {
    // Validate required fields
    if (!selectFlatform || !data.password || !data.api || !data.apiSecret) {
      dispatch(
        modalConfig({
          text1: 'Vui lòng điền đầy đủ thông tin',
          visible: true,
        }),
      );
      return;
    }

    setIsConnecting(true);

    try {
      dispatch(
        modalConfig({
          text1: `Đang kiểm tra kết nối với ${selectFlatform}...`,
          visible: true,
        }),
      );

      const result = await connectExchange({
        exchangeKey: selectFlatform,
        apiKey: data.api,
        apiSecretKey: data.apiSecret,
        password: data.password,
      });

      if (result.success) {
        dispatch(
          modalConfig({
            text1: `Kết nối sàn giao dịch ${selectFlatform} thành công`,
            visible: true,
          }),
        );
        setSelectFlatform(null);
        sheetRef.current?.forceClose();
      } else {
        dispatch(
          modalConfig({
            text1: `Kết nối thất bại: ${result.error}`,
            visible: true,
          }),
        );
      }
    } catch (error: any) {
      dispatch(
        modalConfig({
          text1: `Kết nối thất bại: ${error.message}`,
          visible: true,
        }),
      );
    } finally {
      setIsConnecting(false);
    }
  };

  const handleSelect = useCallback((item: any) => {
    setSelectFlatform(item.name);
    translateXInput.value = withTiming(0, {duration: 500});
    translateX.value = withTiming(-1000, {duration: 500});
  }, []);

  const handleCancel = useCallback(() => {
    sheetRef.current?.close();
    setSelectFlatform(null);
    setIsConnecting(false);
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
    setIsConnecting(false);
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
                {/* Password input field */}
                <BottomSheetInput
                  label="Password"
                  placeholder="Nhập Password"
                  name="password"
                  errors={errors}
                  control={control}
                  onBlur={() => handleBlur}
                  marginTop={errors.exchangeKey ? 4 * scaleH : 24 * scaleH}
                />
                <BottomSheetInput
                  label="API Key"
                  placeholder="Nhập API Key"
                  name="api"
                  errors={errors}
                  control={control}
                  onBlur={() => handleBlur}
                  marginTop={errors.password ? 4 * scaleH : 24 * scaleH}
                />
                <BottomSheetInput
                  label="API Secret"
                  placeholder="Nhập API Secret"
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
                      opacity: isConnecting || isValidating ? 0.7 : 1,
                    },
                  ]}
                  onPress={handleSubmit(onSubmit)}
                  disabled={isConnecting || isValidating}>
                  <Text color={'black'} center>
                    {isConnecting || isValidating
                      ? 'Đang kết nối...'
                      : 'Kết nối sàn giao dịch'}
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
