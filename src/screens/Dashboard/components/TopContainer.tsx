import {View, StyleSheet, Image, TouchableOpacity} from 'react-native';
import React from 'react';
import Search from '../../../components/svg/Search';
import BellIcon from '../../../components/svg/Bell';
import {images} from '../../../constants';
import {scaleH} from '../../../utils/dimensions';
import Text from '../../../components/Text/Text';
import {useSelector} from 'react-redux';
import {RootState} from '../../../store';
import {useNavigation} from '@react-navigation/native';

type TopProps = {};

const TopContainer: React.FC<TopProps> = ({}) => {
  const account = useSelector((state: RootState) => state.auth.account);
  const account2 = useSelector((state: RootState) => state.auth);
  const navigation = useNavigation();

  const handleProfile = () => {
    navigation.navigate('Profile');
  };

  return (
    <View style={[styles.topContainer]}>
      {/* name avatar container  */}
      <TouchableOpacity
        onPress={handleProfile}
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
        }}>
        <Image
          source={account?.avatar ? {uri: account?.avatar} : images.avatar}
          style={{
            width: 32 * scaleH,
            height: 32 * scaleH,
            borderRadius: 40 * scaleH,
          }}
        />
        <Text color={'white'} marginLeft={15 * scaleH}>
          {account?.name
            ? account?.name.charAt(0).toUpperCase() + account?.name.slice(1)
            : 'No Name'}
        </Text>
      </TouchableOpacity>
      {/* icon container  */}
      <View style={{flexDirection: 'row', gap: 15 * scaleH}}>
        {/* <Search />
        <BellIcon /> */}
        <Image
          source={images.app_logo}
          style={{width: 24 * scaleH, height: 24 * scaleH}}
        />
      </View>
    </View>
  );
};

export default React.memo(TopContainer);

const styles = StyleSheet.create({
  topContainer: {
    flexDirection: 'row',
    marginVertical: 16 * scaleH,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
