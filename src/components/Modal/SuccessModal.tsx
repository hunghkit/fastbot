import {View, Modal} from 'react-native';
import React from 'react';
import LottieView from 'lottie-react-native';
import Text from '../Text/Text';
import {scaleH} from '../../utils/dimensions';
import {useDispatch, useSelector} from 'react-redux';
import {RootState} from '../../store';
import {offModal} from '../../store/modal';
import {COLORS} from '../../constants/theme';

type ModalProps = {};

const SuccessModal: React.FC<ModalProps> = ({}) => {
  const modal = useSelector((state: RootState) => state.modal);
  const dispatch = useDispatch();
  React.useEffect(() => {
    if (modal.visible) {
      setTimeout(() => dispatch(offModal()), 3500);
    }
  }, [modal]);
  return (
    <Modal animationType="fade" transparent={true} visible={modal.visible}>
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: 'rgba(0,0,0,0.8)',
        }}>
        <View
          style={{
            width: 325 * scaleH,
            height: 260 * scaleH,
            backgroundColor: 'rgba(26, 104, 70, 0.78)',
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: 20 * scaleH,
          }}>
          <LottieView
            autoPlay
            loop
            style={{width: 150 * scaleH, height: 150 * scaleH}}
            resizeMode="contain"
            source={require('../../assets/lottie/success.json')}
          />
          <Text center font="bold" size={18} color={COLORS.text}>
            {modal.text1}
          </Text>
          <Text center font="medium" size={16} color={COLORS.text}>
            {modal.text2}
          </Text>
        </View>
      </View>
    </Modal>
  );
};

export default SuccessModal;
