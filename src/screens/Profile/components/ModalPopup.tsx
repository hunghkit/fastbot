import {View, Modal, TouchableOpacity} from 'react-native';
import React from 'react';
import {scaleH} from '../../../utils/dimensions';
import Question from '../../../components/svg/Question';
import Text from '../../../components/Text/Text';
import {COLORS} from '../../../constants/theme';
import Warning from '../../../components/svg/Warning';

interface TypeProps {
  showModal: boolean;
  accept: (bl: boolean) => void;
  reject: (bl: boolean) => void;
  type: 'logout' | 'delete';
}

const ModalPopup: React.FC<TypeProps> = ({
  showModal = false,
  accept,
  reject,
  type,
}) => {
  return (
    <Modal animationType="fade" transparent={true} visible={showModal}>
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
            height: 289 * scaleH,
            backgroundColor: 'rgba(16, 39, 29, 1)',
            alignItems: 'center',
            borderRadius: 20 * scaleH,
          }}>
          <View style={{marginTop: 70 * scaleH}} />
          {type == 'delete' ? <Warning /> : <Question />}
          <Text font="regular" color="white" marginVertical={23 * scaleH}>
            {type == 'delete'
              ? 'Bạn có chắc muốn xóa tài khoản'
              : 'Bạn có chắc muốn đăng xuất'}
          </Text>
          <View style={{flexDirection: 'row', gap: 20 * scaleH}}>
            <TouchableOpacity
              onPress={() => accept(false)}
              style={{
                width: 136 * scaleH,
                height: 50 * scaleH,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: COLORS.buttonDisable,
                borderRadius: 8 * scaleH,
              }}>
              <Text size={16} font="bold" color="black">
                Hủy bỏ
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => reject(true)}
              style={{
                width: 136 * scaleH,
                height: 50 * scaleH,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor:
                  type == 'delete' ? COLORS.warning : COLORS.primaryColor,
                borderRadius: 8 * scaleH,
              }}>
              <Text size={16} font="bold" color="black">
                Đồng ý
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ModalPopup;
