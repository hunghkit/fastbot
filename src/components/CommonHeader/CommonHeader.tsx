import React from 'react';
import {View, TouchableOpacity} from 'react-native';
import Text from '../../components/Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import ArrowLeft from '../../components/svg/ArrowLeft';
import Reload from '../../components/svg/Reload';

export interface CommonHeaderProps {
  title: string;
  subtitle?: string;
  showBackButton?: boolean;
  showReloadButton?: boolean;
  showActionButton?: boolean;
  actionButtonText?: string;
  actionButtonColor?: string;
  onBackPress?: () => void;
  onReloadPress?: () => void;
  onActionPress?: () => void;
  loading?: boolean;
  padding?: number;
  rightComponent?: React.ReactNode;
}

const CommonHeader: React.FC<CommonHeaderProps> = ({
  title,
  subtitle,
  showBackButton = false,
  showReloadButton = false,
  showActionButton = false,
  actionButtonText = 'Action',
  actionButtonColor = COLORS.warning,
  onBackPress,
  onReloadPress,
  onActionPress,
  loading = false,
  rightComponent,
  padding,
}) => {
  return (
    <View
      style={{
        paddingVertical: 12 * scaleH,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.inputPlaceHolder,
        paddingHorizontal:
          typeof padding === 'number' ? padding * scaleH : 16 * scaleH,
      }}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
        {/* Left Section */}
        <View style={{flex: 1}}>
          {showBackButton ? (
            <TouchableOpacity
              onPress={onBackPress}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8 * scaleH,
                marginBottom: 8 * scaleH,
              }}>
              <ArrowLeft />
              <Text size={18} font="bold" color="white">
                {title}
              </Text>
            </TouchableOpacity>
          ) : (
            <View>
              <Text
                font="bold"
                size={20}
                color="white"
                marginBottom={4 * scaleH}>
                {title}
              </Text>
              {subtitle && (
                <Text size={14} color={COLORS.textDescription}>
                  {subtitle}
                </Text>
              )}
            </View>
          )}
        </View>

        {/* Right Section */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12 * scaleH,
          }}>
          {rightComponent}

          {showReloadButton && (
            <TouchableOpacity onPress={onReloadPress}>
              <Reload loading={loading} />
            </TouchableOpacity>
          )}

          {showActionButton && (
            <TouchableOpacity
              onPress={onActionPress}
              style={{
                backgroundColor: actionButtonColor,
                paddingHorizontal: 12 * scaleH,
                paddingVertical: 6 * scaleH,
                borderRadius: 4 * scaleH,
              }}>
              <Text font="medium" size={12} color="white">
                {actionButtonText}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

export default CommonHeader;
