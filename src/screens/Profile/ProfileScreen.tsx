import {View, TouchableOpacity, Image, StyleSheet, Modal} from 'react-native';
import React from 'react';
import Text from '../../components/Text/Text';
import {RootStackScreenProps} from '../../../@types/navigation';
import LayoutContainer from '../../components/Layout/LayoutContainer';
import {scaleH} from '../../utils/dimensions';
import ArrowLeft from '../../components/svg/ArrowLeft';
import {COLORS} from '../../constants/theme';
import {useDispatch, useSelector} from 'react-redux';
import {RootState} from '../../store';
import {images} from '../../constants';
import Logout from '../../components/svg/Logout';
import Trash from '../../components/svg/Trash';
import Question from '../../components/svg/Question';
import ModalPopup from './components/ModalPopup';
import {logout} from '../../store/auth';
import {storeDataAuth} from '../../store/bingxApi';
import {loggedHandle} from '../../store/login';

const ProfileScreen = ({navigation}: RootStackScreenProps<'Profile'>) => {
  const account = useSelector((state: RootState) => state.auth.account);
  const dispatch = useDispatch();
  const [pressedButtonIndex, setPressedButtonIndex] = React.useState<
    number | null
  >(null);
  const [modalLogOut, setModalLogOut] = React.useState<boolean>(false);
  const [modalDelete, setModalDelete] = React.useState<boolean>(false);

  const handleLogout = (bl: boolean) => {
    if (bl) {
      setModalLogOut(false);
      dispatch(logout());
      dispatch(loggedHandle(0));
      dispatch(storeDataAuth({apiKey: '', apiSecretKey: ''}));
      navigation.reset({
        index: 0,
        routes: [{name: 'Login'}],
      });
    } else {
      setModalLogOut(false);
    }
  };

  const handleDeleteAccount = (bl: boolean) => {
    if (bl) {
      setModalDelete(false);
      dispatch(logout());
      dispatch(loggedHandle(0));
      dispatch(storeDataAuth({apiKey: '', apiSecretKey: ''}));
      navigation.reset({
        index: 0,
        routes: [{name: 'Login'}],
      });
    } else {
      setModalDelete(false);
    }
  };

  React.useEffect(() => {
    if (modalLogOut) {
    }
  }, []);

  const buttonArr = [
    {name: 'Đăng xuất', ic: <Logout />, callback: () => setModalLogOut(true)},
    {
      name: 'Xóa tài khoản',
      ic: <Trash />,
      callback: () => setModalDelete(true),
    },
  ];

  const Button = ({
    text,
    Icon,
    index,
    callback,
  }: {
    text: string;
    Icon: any;
    index: number;
    callback: () => void;
  }) => {
    return (
      <TouchableOpacity
        style={[
          styles.buttonContainer,
          index == pressedButtonIndex && {backgroundColor: COLORS.darkColor},
        ]}
        onPress={() => {
          setPressedButtonIndex(index);
          callback();
        }}>
        {Icon}
        <Text
          color={
            index == pressedButtonIndex ? COLORS.primaryColor : COLORS.text
          }
          style={{marginLeft: 15 * scaleH}}>
          {text}
        </Text>
      </TouchableOpacity>
    );
  };
  return (
    <LayoutContainer style={{marginHorizontal: 0}}>
      <View style={{flex: 1}}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginTop: 30 * scaleH,
            gap: 15 * scaleH,
            marginHorizontal: 20 * scaleH,
          }}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ArrowLeft />
          </TouchableOpacity>
          <Text color={COLORS.primaryColor} size={20} font="bold">
            Quản lý tài khoản
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            gap: 20 * scaleH,
            alignItems: 'center',
            backgroundColor: COLORS.buttonColor,
            borderTopRightRadius: 15 * scaleH,
            borderTopLeftRadius: 15 * scaleH,
            height: 85 * scaleH,
            marginVertical: 24 * scaleH,
          }}>
          <Image
            source={account?.avatar ? {uri: account?.avatar} : images.avatar}
            style={{
              width: 58 * scaleH,
              height: 58 * scaleH,
              marginLeft: 20 * scaleH,
            }}
            resizeMode="contain"
          />
          <View>
            <Text size={16} color={COLORS.text}>
              {account?.email}
            </Text>
            <Text font="regular" size={16} color={COLORS.text}>
              ID
            </Text>
          </View>
        </View>
        <View
          style={{
            marginHorizontal: 20 * scaleH,
          }}>
          <Text color={COLORS.text} marginBottom={24 * scaleH}>
            Tổng quan
          </Text>
          <View
            style={{
              backgroundColor: COLORS.darkerColor,
              borderRadius: 15 * scaleH,
              paddingVertical: 13 * scaleH,
            }}>
            {buttonArr.map((item, index) => {
              return (
                <Button
                  key={index}
                  Icon={item.ic}
                  text={item.name}
                  index={index}
                  callback={() => item.callback()}
                />
              );
            })}
          </View>
        </View>
      </View>
      <ModalPopup
        showModal={modalLogOut}
        type="logout"
        accept={bl => handleLogout(bl)}
        reject={bl => handleLogout(bl)}
      />
      <ModalPopup
        showModal={modalDelete}
        type="delete"
        accept={bl => handleDeleteAccount(bl)}
        reject={bl => handleDeleteAccount(bl)}
      />
    </LayoutContainer>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  buttonContainer: {
    paddingHorizontal: 20 * scaleH,
    height: 56 * scaleH,
    flexDirection: 'row',
    gap: 15 * scaleH,
    alignItems: 'center',
  },
});
