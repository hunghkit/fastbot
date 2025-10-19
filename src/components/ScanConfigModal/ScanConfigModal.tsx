import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
  TextInput,
} from 'react-native';
import LayoutContainer from '../Layout/LayoutContainer';
import Text from '../Text/Text';
import {Icon} from '../Icon';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import {
  useMasterScanSettings,
  useSymbolScanSettings,
} from '../../store/scan/hooks';
import {useMasterSettings} from '../../store/botManagement/hooks';
import {ScanSettings} from '../../store/scan';

interface ScanConfigModalProps {
  visible: boolean;
  onClose: () => void;
  symbol?: string; // Optional symbol for symbol-specific config
}

const ScanConfigModal: React.FC<ScanConfigModalProps> = ({
  visible,
  onClose,
  symbol,
}) => {
  const {masterSettings, setSettings, updateSettings, initializeFromBot} =
    useMasterScanSettings();
  const {effectiveSettings, updateSettings: updateSymbolSettings} =
    useSymbolScanSettings(symbol);
  const {masterSettings: masterBotSettings} = useMasterSettings();

  const [settings, setLocalSettings] = useState<ScanSettings | null>(null);
  const [activeTab, setActiveTab] = useState<
    'general' | 'technical' | 'filters' | 'notifications'
  >('general');
  const [isEditing, setIsEditing] = useState(false);

  console.log('settings:', settings);

  // Initialize settings only when modal becomes visible
  useEffect(() => {
    if (visible && !settings) {
      // Initialize from master bot settings if not already initialized
      if (!masterSettings && masterBotSettings) {
        initializeFromBot(masterBotSettings);
      }

      // Use effective settings (master + symbol overrides)
      const currentSettings = effectiveSettings || masterSettings;
      if (currentSettings) {
        setLocalSettings(currentSettings);
      }
    }
  }, [visible]); // Only depend on visible to avoid continuous resets

  // Separate effect to handle settings updates when not editing
  useEffect(() => {
    if (visible && !isEditing && effectiveSettings) {
      // Only update if we're not currently editing and settings have changed
      setLocalSettings(effectiveSettings);
    }
  }, [visible, effectiveSettings, isEditing]);

  // Reset local settings when modal closes
  useEffect(() => {
    if (!visible) {
      setLocalSettings(null);
      setIsEditing(false);
    }
  }, [visible]);

  const saveSettings = useCallback(() => {
    if (!settings) return;

    if (symbol) {
      // Save symbol-specific settings
      updateSymbolSettings(symbol, settings);
    } else {
      // Save master settings
      setSettings(settings);
    }

    Alert.alert('Thành công', 'Cài đặt scan đã được lưu');
    setIsEditing(false);
  }, [settings, symbol, setSettings, updateSymbolSettings]);

  const resetSettings = useCallback(() => {
    Alert.alert(
      'Xác nhận',
      'Bạn có chắc chắn muốn reset về cài đặt mặc định?',
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            if (masterBotSettings) {
              initializeFromBot(masterBotSettings);
            }
            setIsEditing(true);
          },
        },
      ],
    );
  }, [masterBotSettings, initializeFromBot]);

  const updateSetting = <K extends keyof ScanSettings>(
    key: K,
    value: ScanSettings[K],
  ) => {
    console.log(key, value, settings);

    if (settings) {
      setLocalSettings(prev => {
        // Only update if the value actually changed
        if (prev && prev[key] !== value) {
          return {...prev, [key]: value};
        }
        return prev;
      });
      setIsEditing(true);
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <TouchableOpacity onPress={onClose}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <View style={styles.headerTitle}>
          <Text font="bold" size={18} color="white">
            Cấu hình Scan {symbol ? `- ${symbol}` : ''}
          </Text>
          <Text size={12} color={COLORS.textDescription}>
            {symbol ? 'Cài đặt riêng cho symbol' : 'Cài đặt chung'}
          </Text>
        </View>
      </View>
      <View style={styles.headerActions}>
        {isEditing && (
          <TouchableOpacity style={styles.saveButton} onPress={saveSettings}>
            <Text font="medium" size={14} color="white">
              Lưu
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderTabs = () => {
    const tabs = [
      {key: 'general', label: 'Chung', icon: 'settings'},
      {key: 'technical', label: 'Kỹ thuật', icon: 'bar-chart-2'},
      {key: 'filters', label: 'Lọc', icon: 'filter'},
      {key: 'notifications', label: 'Thông báo', icon: 'bell'},
    ];

    return (
      <View style={styles.tabsContainer}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key as any)}>
            <Icon
              name={tab.icon as any}
              size={14}
              color={activeTab === tab.key ? 'white' : COLORS.textDescription}
            />
            <Text
              size={10}
              color={activeTab === tab.key ? 'white' : COLORS.textDescription}
              marginLeft={4 * scaleW}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderGeneralSettings = () => {
    if (!settings) return null;

    return (
      <ScrollView
        style={styles.tabContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.settingsContainer}>
          <Text font="bold" size={16} color="white" marginBottom={12 * scaleH}>
            Cài đặt chung
          </Text>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Chiến lược scan
            </Text>
            <View style={styles.inputContainer}>
              <Text
                size={12}
                color={COLORS.textDescription}
                marginRight={8 * scaleW}>
                Trend
              </Text>
              <View style={styles.strategyBadge}>
                <Text size={10} color="white">
                  Mặc định
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Khoảng thời gian scan
            </Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={settings.scanInterval.toString()}
                onChangeText={text =>
                  updateSetting('scanInterval', parseInt(text) || 5)
                }
                keyboardType="numeric"
                placeholder="5"
              />
              <Text
                size={12}
                color={COLORS.textDescription}
                marginLeft={8 * scaleW}>
                phút
              </Text>
            </View>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Tự động scan
            </Text>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                {
                  backgroundColor: settings.autoScan
                    ? COLORS.textGreen
                    : COLORS.darkColor,
                },
              ]}
              onPress={() => updateSetting('autoScan', !settings.autoScan)}>
              <Text size={12} color="white">
                {settings.autoScan ? 'Bật' : 'Tắt'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Scan tất cả cặp
            </Text>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                {
                  backgroundColor: settings.scanAllPairs
                    ? COLORS.textGreen
                    : COLORS.darkColor,
                },
              ]}
              onPress={() =>
                updateSetting('scanAllPairs', !settings.scanAllPairs)
              }>
              <Text size={12} color="white">
                {settings.scanAllPairs ? 'Bật' : 'Tắt'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Timeframe chính
            </Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={settings.timeframe}
                onChangeText={text => updateSetting('timeframe', text)}
                placeholder="1h"
              />
            </View>
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderTechnicalSettings = () => {
    if (!settings) return null;

    return (
      <ScrollView
        style={styles.tabContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.settingsContainer}>
          <Text font="bold" size={16} color="white" marginBottom={12 * scaleH}>
            Chỉ báo kỹ thuật
          </Text>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              EMA Periods
            </Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={settings.emaPeriods.join(', ')}
                onChangeText={text => {
                  const periods = text
                    .split(',')
                    .map(p => parseInt(p.trim()))
                    .filter(p => !isNaN(p));
                  updateSetting(
                    'emaPeriods',
                    periods.length > 0 ? periods : [21, 50, 89, 200],
                  );
                }}
                placeholder="21, 50, 89, 200"
              />
            </View>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              RSI Period
            </Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={settings.rsiPeriod.toString()}
                onChangeText={text =>
                  updateSetting('rsiPeriod', parseInt(text) || 14)
                }
                keyboardType="numeric"
                placeholder="14"
              />
            </View>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              RSI Overbought
            </Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={settings.rsiOverbought.toString()}
                onChangeText={text =>
                  updateSetting('rsiOverbought', parseInt(text) || 70)
                }
                keyboardType="numeric"
                placeholder="70"
              />
            </View>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              RSI Oversold
            </Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={settings.rsiOversold.toString()}
                onChangeText={text =>
                  updateSetting('rsiOversold', parseInt(text) || 30)
                }
                keyboardType="numeric"
                placeholder="30"
              />
            </View>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              ADX Period
            </Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={settings.adxPeriod.toString()}
                onChangeText={text =>
                  updateSetting('adxPeriod', parseInt(text) || 14)
                }
                keyboardType="numeric"
                placeholder="14"
              />
            </View>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              ADX Threshold
            </Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={settings.adxThreshold.toString()}
                onChangeText={text =>
                  updateSetting('adxThreshold', parseInt(text) || 25)
                }
                keyboardType="numeric"
                placeholder="25"
              />
            </View>
          </View>
        </View>

        <View style={styles.settingsContainer}>
          <Text font="bold" size={16} color="white" marginBottom={12 * scaleH}>
            Ngưỡng tín hiệu
          </Text>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Volume tối thiểu
            </Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={settings.minVolume.toString()}
                onChangeText={text =>
                  updateSetting('minVolume', parseInt(text) || 1000000)
                }
                keyboardType="numeric"
                placeholder="1000000"
              />
            </View>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Ngưỡng thay đổi giá (%)
            </Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={settings.priceChangeThreshold.toString()}
                onChangeText={text =>
                  updateSetting('priceChangeThreshold', parseInt(text) || 5)
                }
                keyboardType="numeric"
                placeholder="5"
              />
            </View>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Ngưỡng breakout (%)
            </Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={settings.breakoutThreshold.toString()}
                onChangeText={text =>
                  updateSetting('breakoutThreshold', parseInt(text) || 2)
                }
                keyboardType="numeric"
                placeholder="2"
              />
            </View>
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderFilterSettings = () => {
    if (!settings) return null;

    return (
      <ScrollView
        style={styles.tabContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.settingsContainer}>
          <Text font="bold" size={16} color="white" marginBottom={12 * scaleH}>
            Danh sách lọc
          </Text>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Whitelist
            </Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={settings.whitelist.join(', ')}
                onChangeText={text => {
                  const list = text
                    .split(',')
                    .map(s => s.trim().toUpperCase())
                    .filter(s => s.length > 0);
                  updateSetting('whitelist', list);
                }}
                placeholder="BTCUSDT, ETHUSDT, ADAUSDT"
              />
            </View>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Blacklist
            </Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={settings.blacklist.join(', ')}
                onChangeText={text => {
                  const list = text
                    .split(',')
                    .map(s => s.trim().toUpperCase())
                    .filter(s => s.length > 0);
                  updateSetting('blacklist', list);
                }}
                placeholder="DOGEUSDT"
              />
            </View>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Volume tối thiểu
            </Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={settings.minVolume.toString()}
                onChangeText={text =>
                  updateSetting('minVolume', parseInt(text) || 100000000)
                }
                keyboardType="numeric"
                placeholder="100000000"
              />
            </View>
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderNotificationSettings = () => {
    if (!settings) return null;

    return (
      <ScrollView
        style={styles.tabContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.settingsContainer}>
          <Text font="bold" size={16} color="white" marginBottom={12 * scaleH}>
            Thông báo
          </Text>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Bật thông báo
            </Text>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                {
                  backgroundColor: settings.enableNotifications
                    ? COLORS.textGreen
                    : COLORS.darkColor,
                },
              ]}
              onPress={() =>
                updateSetting(
                  'enableNotifications',
                  !settings.enableNotifications,
                )
              }>
              <Text size={12} color="white">
                {settings.enableNotifications ? 'Bật' : 'Tắt'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Telegram Alerts
            </Text>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                {
                  backgroundColor: settings.telegramAlerts
                    ? COLORS.textGreen
                    : COLORS.darkColor,
                },
              ]}
              onPress={() =>
                updateSetting('telegramAlerts', !settings.telegramAlerts)
              }>
              <Text size={12} color="white">
                {settings.telegramAlerts ? 'Bật' : 'Tắt'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Discord Alerts
            </Text>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                {
                  backgroundColor: settings.discordAlerts
                    ? COLORS.textGreen
                    : COLORS.darkColor,
                },
              ]}
              onPress={() =>
                updateSetting('discordAlerts', !settings.discordAlerts)
              }>
              <Text size={12} color="white">
                {settings.discordAlerts ? 'Bật' : 'Tắt'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderContent = () => {
    if (!settings) {
      return (
        <View style={styles.loadingContainer}>
          <Text size={16} color={COLORS.textDescription} center>
            Đang tải cài đặt...
          </Text>
        </View>
      );
    }

    switch (activeTab) {
      case 'general':
        return renderGeneralSettings();
      case 'technical':
        return renderTechnicalSettings();
      case 'filters':
        return renderFilterSettings();
      case 'notifications':
        return renderNotificationSettings();
      default:
        return renderGeneralSettings();
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="formSheet">
      <LayoutContainer noBottomSafeArea>
        {renderHeader()}
        {renderTabs()}
        {renderContent()}

        {/* Reset Button */}
        <View style={styles.resetContainer}>
          <TouchableOpacity style={styles.resetButton} onPress={resetSettings}>
            <Icon name="refresh-cw" size={16} color={COLORS.warning} />
            <Text
              font="medium"
              size={14}
              color={COLORS.warning}
              marginLeft={8 * scaleW}>
              Reset về mặc định
            </Text>
          </TouchableOpacity>
        </View>
      </LayoutContainer>
    </Modal>
  );
};

const styles = StyleSheet.create({
  header: {
    padding: 20 * scaleH,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerTitle: {
    paddingHorizontal: 16 * scaleH,
    justifyContent: 'flex-start',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: COLORS.buttonColor,
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 8 * scaleH,
    borderRadius: 6 * scaleH,
  },

  // Tab styles
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 4 * scaleH,
    marginHorizontal: 20 * scaleW,
    marginBottom: 20 * scaleH,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8 * scaleH,
    borderRadius: 6 * scaleH,
  },
  activeTab: {
    backgroundColor: COLORS.buttonColor,
  },
  tabContent: {
    flex: 1,
    paddingHorizontal: 20 * scaleH,
  },

  // Settings styles
  settingsContainer: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 20 * scaleH,
    marginBottom: 20 * scaleH,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.darkColor,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
  },
  textInput: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 6 * scaleH,
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 8 * scaleH,
    color: COLORS.text,
    fontSize: 14 * scaleH,
    minWidth: 80 * scaleW,
    textAlign: 'right',
  },
  toggleButton: {
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 6 * scaleH,
    borderRadius: 6 * scaleH,
  },
  strategyBadge: {
    backgroundColor: COLORS.buttonColor,
    paddingHorizontal: 8 * scaleW,
    paddingVertical: 4 * scaleH,
    borderRadius: 4 * scaleH,
  },

  // Reset button
  resetContainer: {
    paddingHorizontal: 20 * scaleW,
    paddingBottom: 20 * scaleH,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.darkColor,
    paddingVertical: 12 * scaleH,
    borderRadius: 8 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.warning,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40 * scaleH,
  },
});

export default ScanConfigModal;
