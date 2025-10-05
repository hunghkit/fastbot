import {StyleSheet, View} from 'react-native';
import Text from '../../../components/Text/Text';
import {scaleH, scaleW} from '../../../utils/dimensions';
import {COLORS} from '../../../constants/theme';
import {Icon} from '../../../components/Icon';

interface SettingItemProps {
  label: string;
  description?: string;
  children: React.ReactNode;
  row?: boolean;
  input?: boolean;
  icon?: string;
}

export const SettingItem: React.FC<SettingItemProps> = ({
  label,
  description,
  children,
  row,
  icon,
  input,
}) => {
  return (
    <View
      style={[
        styles.settingItem,
        input && {
          borderRadius: 4,
          paddingTop: 8 * scaleH,
          paddingHorizontal: 4 * scaleH,
          backgroundColor: COLORS.inputPlaceHolder,
        },
        row && {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        },
      ]}>
      <View
        style={[
          styles.settingLabel,
          input && {paddingHorizontal: 8 * scaleH, marginBottom: 0},
        ]}>
        <View style={styles.labelContainer}>
          {icon && (
            <Icon name={icon as any} size={14} color={COLORS.textDescription} />
          )}
          <Text style={[styles.labelText, icon ? styles.labelWithIcon : null]}>
            {label}
          </Text>
        </View>
        {description && (
          <Text style={styles.descriptionText}>{description}</Text>
        )}
      </View>
      <View style={styles.settingControl}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  settingItem: {
    marginBottom: 20 * scaleH,
  },
  settingLabel: {
    marginBottom: 8 * scaleH,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4 * scaleH,
  },
  labelText: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.text,
  },
  labelWithIcon: {
    marginLeft: 4 * scaleH,
  },
  descriptionText: {
    fontSize: 12 * scaleW,
    color: COLORS.textDescription, // Corrected color
  },
  settingControl: {
    // Control wrapper
    paddingBottom: 8 * scaleH,
  },
});
