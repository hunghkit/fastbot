import {StyleSheet, View} from 'react-native';
import Text from '../../../components/Text/Text';
import {scaleH, scaleW} from '../../../utils/dimensions';
import {COLORS} from '../../../constants/theme';

interface SettingItemProps {
  label: string;
  description?: string;
  children: React.ReactNode;
  row?: boolean;
}

export const SettingItem: React.FC<SettingItemProps> = ({
  label,
  description,
  children,
  row,
}) => {
  return (
    <View
      style={[
        styles.settingItem,
        row && {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        },
      ]}>
      <View style={styles.settingLabel}>
        <Text style={styles.labelText}>{label}</Text>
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
  labelText: {
    fontSize: 14 * scaleW,
    fontWeight: '500',
    color: COLORS.primaryColor, // Corrected color
    marginBottom: 4 * scaleH,
  },
  descriptionText: {
    fontSize: 12 * scaleW,
    color: COLORS.border, // Corrected color
  },
  settingControl: {
    // Control wrapper
  },
});
