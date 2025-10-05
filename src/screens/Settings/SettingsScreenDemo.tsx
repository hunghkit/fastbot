import {View, ScrollView, TouchableOpacity, Switch, Alert} from 'react-native';
import React, {useState} from 'react';
import Text from '../../components/Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import LayoutContainer from '../../components/Layout/LayoutContainer';

type SettingsScreenProps = {
  navigation: any;
};

const SettingsScreenDemo: React.FC<SettingsScreenProps> = ({navigation}) => {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất?', [
      {text: 'Hủy', style: 'cancel'},
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: () => {
          // Handle logout logic
          navigation.navigate('Login');
        },
      },
    ]);
  };

  const handleClearCache = () => {
    Alert.alert('Xóa Cache', 'Bạn có chắc chắn muốn xóa cache?', [
      {text: 'Hủy', style: 'cancel'},
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () => {
          // Handle clear cache logic
          Alert.alert('Thành công', 'Cache đã được xóa');
        },
      },
    ]);
  };

  const SettingItem = ({
    title,
    subtitle,
    onPress,
    rightComponent,
    showArrow = true,
  }: {
    title: string;
    subtitle?: string;
    onPress?: () => void;
    rightComponent?: React.ReactNode;
    showArrow?: boolean;
  }) => (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12 * scaleH,
        paddingHorizontal: 16 * scaleH,
        backgroundColor: COLORS.darkerColor,
        borderRadius: 8 * scaleH,
        marginBottom: 8 * scaleH,
      }}>
      <View style={{flex: 1}}>
        <Text font="medium" size={14} color="white">
          {title}
        </Text>
        {subtitle && (
          <Text
            font="regular"
            size={12}
            color={COLORS.textDescription}
            marginTop={2 * scaleH}>
            {subtitle}
          </Text>
        )}
      </View>
      <View style={{flexDirection: 'row', alignItems: 'center'}}>
        {rightComponent}
        {showArrow && !rightComponent && (
          <Text
            color={COLORS.textDescription}
            size={14}
            marginLeft={8 * scaleH}>
            ›
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <LayoutContainer>
      <ScrollView style={{flex: 1}}>
        {/* Header */}
        <View
          style={{
            paddingHorizontal: 16 * scaleH,
            paddingVertical: 12 * scaleH,
            backgroundColor: COLORS.darkerColor,
            borderBottomWidth: 1,
            borderBottomColor: COLORS.inputPlaceHolder,
          }}>
          {/* Top Navigation */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12 * scaleH,
            }}>
            <TouchableOpacity onPress={handleBackPress}>
              <Text color={COLORS.buttonColor} size={18} font="bold">
                ←
              </Text>
            </TouchableOpacity>

            <Text font="bold" size={18} color="white">
              Cài đặt
            </Text>

            <View style={{width: 18}} />
          </View>
        </View>

        {/* Main Content */}
        <View style={{padding: 12 * scaleH}}>
          {/* Account Settings */}
          <View style={{marginBottom: 16 * scaleH}}>
            <Text font="bold" size={14} color="white" marginBottom={8 * scaleH}>
              Tài khoản
            </Text>

            <SettingItem
              title="Thông tin cá nhân"
              subtitle="Chỉnh sửa thông tin tài khoản"
              onPress={() =>
                Alert.alert('Thông tin cá nhân', 'Tính năng đang phát triển')
              }
            />

            <SettingItem
              title="Đổi mật khẩu"
              subtitle="Cập nhật mật khẩu bảo mật"
              onPress={() =>
                Alert.alert('Đổi mật khẩu', 'Tính năng đang phát triển')
              }
            />

            <SettingItem
              title="Xác thực 2FA"
              subtitle="Bảo mật tài khoản với 2FA"
              onPress={() => Alert.alert('2FA', 'Tính năng đang phát triển')}
            />
          </View>

          {/* Trading Settings */}
          <View style={{marginBottom: 16 * scaleH}}>
            <Text font="bold" size={14} color="white" marginBottom={8 * scaleH}>
              Trading
            </Text>

            <SettingItem
              title="Thông báo"
              subtitle="Nhận thông báo về giao dịch"
              rightComponent={
                <Switch
                  value={notifications}
                  onValueChange={setNotifications}
                  trackColor={{
                    false: COLORS.inputPlaceHolder,
                    true: COLORS.buttonColor,
                  }}
                  thumbColor={
                    notifications ? COLORS.textGreen : COLORS.textDescription
                  }
                />
              }
              showArrow={false}
            />

            <SettingItem
              title="Tự động làm mới"
              subtitle="Tự động cập nhật dữ liệu"
              rightComponent={
                <Switch
                  value={autoRefresh}
                  onValueChange={setAutoRefresh}
                  trackColor={{
                    false: COLORS.inputPlaceHolder,
                    true: COLORS.buttonColor,
                  }}
                  thumbColor={
                    autoRefresh ? COLORS.textGreen : COLORS.textDescription
                  }
                />
              }
              showArrow={false}
            />

            <SettingItem
              title="Âm thanh"
              subtitle="Phát âm thanh khi giao dịch"
              rightComponent={
                <Switch
                  value={soundEnabled}
                  onValueChange={setSoundEnabled}
                  trackColor={{
                    false: COLORS.inputPlaceHolder,
                    true: COLORS.buttonColor,
                  }}
                  thumbColor={
                    soundEnabled ? COLORS.textGreen : COLORS.textDescription
                  }
                />
              }
              showArrow={false}
            />
          </View>

          {/* Security Settings */}
          <View style={{marginBottom: 16 * scaleH}}>
            <Text font="bold" size={14} color="white" marginBottom={8 * scaleH}>
              Bảo mật
            </Text>

            <SettingItem
              title="Sinh trắc học"
              subtitle="Đăng nhập bằng vân tay/Face ID"
              rightComponent={
                <Switch
                  value={biometricEnabled}
                  onValueChange={setBiometricEnabled}
                  trackColor={{
                    false: COLORS.inputPlaceHolder,
                    true: COLORS.buttonColor,
                  }}
                  thumbColor={
                    biometricEnabled ? COLORS.textGreen : COLORS.textDescription
                  }
                />
              }
              showArrow={false}
            />

            <SettingItem
              title="Phiên đăng nhập"
              subtitle="Quản lý các phiên đăng nhập"
              onPress={() =>
                Alert.alert('Phiên đăng nhập', 'Tính năng đang phát triển')
              }
            />

            <SettingItem
              title="Lịch sử đăng nhập"
              subtitle="Xem lịch sử đăng nhập"
              onPress={() =>
                Alert.alert('Lịch sử đăng nhập', 'Tính năng đang phát triển')
              }
            />
          </View>

          {/* Appearance Settings */}
          <View style={{marginBottom: 16 * scaleH}}>
            <Text font="bold" size={14} color="white" marginBottom={8 * scaleH}>
              Giao diện
            </Text>

            <SettingItem
              title="Chế độ tối"
              subtitle="Sử dụng giao diện tối"
              rightComponent={
                <Switch
                  value={darkMode}
                  onValueChange={setDarkMode}
                  trackColor={{
                    false: COLORS.inputPlaceHolder,
                    true: COLORS.buttonColor,
                  }}
                  thumbColor={
                    darkMode ? COLORS.textGreen : COLORS.textDescription
                  }
                />
              }
              showArrow={false}
            />

            <SettingItem
              title="Ngôn ngữ"
              subtitle="Tiếng Việt"
              onPress={() =>
                Alert.alert('Ngôn ngữ', 'Tính năng đang phát triển')
              }
            />

            <SettingItem
              title="Đơn vị tiền tệ"
              subtitle="USDT"
              onPress={() =>
                Alert.alert('Đơn vị tiền tệ', 'Tính năng đang phát triển')
              }
            />
          </View>

          {/* Data Settings */}
          <View style={{marginBottom: 16 * scaleH}}>
            <Text font="bold" size={14} color="white" marginBottom={8 * scaleH}>
              Dữ liệu
            </Text>

            <SettingItem
              title="Xóa cache"
              subtitle="Xóa dữ liệu cache ứng dụng"
              onPress={handleClearCache}
            />

            <SettingItem
              title="Xuất dữ liệu"
              subtitle="Xuất dữ liệu giao dịch"
              onPress={() =>
                Alert.alert('Xuất dữ liệu', 'Tính năng đang phát triển')
              }
            />

            <SettingItem
              title="Đồng bộ dữ liệu"
              subtitle="Đồng bộ với cloud"
              onPress={() =>
                Alert.alert('Đồng bộ dữ liệu', 'Tính năng đang phát triển')
              }
            />
          </View>

          {/* About Settings */}
          <View style={{marginBottom: 16 * scaleH}}>
            <Text font="bold" size={14} color="white" marginBottom={8 * scaleH}>
              Thông tin
            </Text>

            <SettingItem title="Phiên bản" subtitle="1.0.0" showArrow={false} />

            <SettingItem
              title="Điều khoản sử dụng"
              subtitle="Xem điều khoản và điều kiện"
              onPress={() =>
                Alert.alert('Điều khoản sử dụng', 'Tính năng đang phát triển')
              }
            />

            <SettingItem
              title="Chính sách bảo mật"
              subtitle="Xem chính sách bảo mật"
              onPress={() =>
                Alert.alert('Chính sách bảo mật', 'Tính năng đang phát triển')
              }
            />

            <SettingItem
              title="Liên hệ hỗ trợ"
              subtitle="Gửi phản hồi và yêu cầu hỗ trợ"
              onPress={() =>
                Alert.alert('Liên hệ hỗ trợ', 'Tính năng đang phát triển')
              }
            />
          </View>

          {/* Logout Button */}
          <TouchableOpacity
            onPress={handleLogout}
            style={{
              backgroundColor: COLORS.warning,
              paddingVertical: 16 * scaleH,
              borderRadius: 8 * scaleH,
              alignItems: 'center',
              marginTop: 8 * scaleH,
            }}>
            <Text font="bold" size={16} color="white">
              Đăng xuất
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LayoutContainer>
  );
};

export default SettingsScreenDemo;
