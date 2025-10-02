import {View, Modal} from 'react-native';
import React from 'react';
import LottieView from 'lottie-react-native';
import Text from '../Text/Text';
import {scaleH} from '../../utils/dimensions';
import {useDispatch, useSelector} from 'react-redux';
import {RootState} from '../../store';
import {offModal} from '../../store/modalFail';
import {COLORS} from '../../constants/theme';

type ModalProps = {};

const FailModal: React.FC<ModalProps> = ({}) => {
  const modal = useSelector((state: RootState) => state.modalFail);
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
            height: 248 * scaleH,
            backgroundColor: 'rgba(26, 104, 70, 0.78)',
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: 20 * scaleH,
          }}>
          <LottieView
            autoPlay
            loop
            style={{width: 100 * scaleH, height: 100 * scaleH}}
            resizeMode="contain"
            source={require('../../assets/lottie/fail.json')}
          />
          <Text
            center
            font="bold"
            size={18}
            color={COLORS.text}
            marginTop={30 * scaleH}>
            Vượt quá quy định
          </Text>
          <Text center font="medium" size={16} color={COLORS.text}>
            {modal.text}
          </Text>
        </View>
      </View>
    </Modal>
  );
};

export default FailModal;
