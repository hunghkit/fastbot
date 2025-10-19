import React, {useState, useCallback, useEffect, useMemo} from 'react';
import {
  View,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Animated,
  ActivityIndicator,
} from 'react-native';
import Text from '../Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import LayoutContainer from '../Layout/LayoutContainer';
import ArrowLeft from '../svg/ArrowLeft';
import {
  SliderControl,
  NumericInput,
  RadioButton,
  SwitchControl,
} from '../SettingsComponents';
import {useSymbolSettings} from '../../store/symbolSettings/hooks';
import {useBotSettingsForSymbol} from '../../store/botSettings/hooks';
import {SymbolSettings as SymbolSettingsType} from '../../store/symbolSettings';

interface SymbolSettingsProps {
  symbol: string;
  onClose: () => void;
  visible: boolean;
}

interface SymbolSettingsState {
  // Risk Management
  maxPositionSize: number;
  maxDailyLoss: number;
  stopLossPercentage: number;
  takeProfitCount: number;
  takeProfitPercentage: number;
  // Order Settings
  orderType: 'market' | 'limit' | 'stop';
  orderSize: number;
  leverage: number;

  // Strategy Settings
  strategy: 'manual' | 'dca' | 'grid' | 'martingale';
  enableAutoTrading: boolean;
  enableNotifications: boolean;
}

const SymbolSettings: React.FC<SymbolSettingsProps> = ({
  symbol,
  onClose,
  visible,
}) => {
  const [activeSection, setActiveSection] = useState<string>('risk');
  const [hasChanges, setHasChanges] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(1));

  // Get symbol-specific settings from Redux
  const {
    settings: symbolSettings,
    isCustomized,
    loading,
    error,
    updateSetting,
    saveSettings,
    resetSettings,
    loadSettings,
  } = useSymbolSettings(symbol);

  // Get default settings from BotSettings Redux store
  const {botSettingsForSymbol: botSettings} = useBotSettingsForSymbol();

  // Load settings when component mounts or symbol changes
  useEffect(() => {
    if (visible && symbol) {
      loadSettings();
    }
  }, [visible, symbol, loadSettings]);

  // Create merged settings (BotSettings + symbol-specific overrides)
  const mergedSettings = useMemo(() => {
    // Create default settings structure
    const defaultSettings = {
      maxPositionSize: botSettings?.maxPositionSize || 100,
      maxDailyLoss: botSettings?.maxDailyLoss || 10,
      stopLossPercentage: botSettings?.stopLossPercentage || 2,
      takeProfitCount: botSettings?.takeProfitCount || 1,
      takeProfitPercentage: botSettings?.takeProfitPercentage || 2,
      orderType: botSettings?.orderType || 'market',
      orderSize: botSettings?.orderSize || 100,
      leverage: botSettings?.leverage || 1,
      strategy: botSettings?.strategy || 'manual',
      enableAutoTrading: botSettings?.enableAutoTrading || false,
      enableNotifications: botSettings?.enableNotifications || false,
    };

    if (!symbolSettings) {
      return defaultSettings;
    }

    // Merge symbol settings with defaults
    return {
      maxPositionSize:
        symbolSettings.maxPositionSize ?? defaultSettings.maxPositionSize,
      maxDailyLoss: symbolSettings.maxDailyLoss ?? defaultSettings.maxDailyLoss,
      stopLossPercentage:
        symbolSettings.stopLossPercentage ?? defaultSettings.stopLossPercentage,
      takeProfitCount:
        symbolSettings.takeProfitCount ?? defaultSettings.takeProfitCount,
      takeProfitPercentage:
        symbolSettings.takeProfitPercentage ??
        defaultSettings.takeProfitPercentage,
      orderType: symbolSettings.orderType ?? defaultSettings.orderType,
      orderSize: symbolSettings.orderSize ?? defaultSettings.orderSize,
      leverage: symbolSettings.leverage ?? defaultSettings.leverage,
      strategy: symbolSettings.strategy ?? defaultSettings.strategy,
      enableAutoTrading:
        symbolSettings.enableAutoTrading ?? defaultSettings.enableAutoTrading,
      enableNotifications:
        symbolSettings.enableNotifications ??
        defaultSettings.enableNotifications,
    };
  }, [symbolSettings, botSettings]);

  console.log('mergedSettings.takeProfitPercentage:', symbolSettings);

  const handleSectionChange = useCallback(
    (sectionKey: string) => {
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0.3,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();

      setActiveSection(sectionKey);
    },
    [fadeAnim],
  );

  const handleSettingChange = useCallback(
    (key: string, value: any) => {
      // Map UI keys to SymbolSettings keys
      const keyMapping: {[key: string]: keyof SymbolSettingsType} = {
        maxPositionSize: 'maxPositionSize',
        maxDailyLoss: 'maxDailyLoss',
        stopLossPercentage: 'stopLossPercentage',
        takeProfitCount: 'takeProfitCount',
        takeProfitPercentage: 'takeProfitPercentage',
        orderType: 'orderType',
        orderSize: 'orderSize',
        leverage: 'leverage',
        strategy: 'strategy',
        enableAutoTrading: 'enableAutoTrading',
        enableNotifications: 'enableNotifications',
      };

      const mappedKey = keyMapping[key];
      if (mappedKey) {
        updateSetting(mappedKey, value);
        setHasChanges(true);
      }
    },
    [updateSetting],
  );

  const handleSave = useCallback(() => {
    if (mergedSettings && symbolSettings) {
      // Only save the symbol-specific settings, not the merged ones
      const settingsToSave = {
        maxPositionSize: mergedSettings.maxPositionSize,
        maxDailyLoss: mergedSettings.maxDailyLoss,
        stopLossPercentage: mergedSettings.stopLossPercentage,
        takeProfitCount: mergedSettings.takeProfitCount,
        takeProfitPercentage: mergedSettings.takeProfitPercentage,
        orderType: mergedSettings.orderType,
        orderSize: mergedSettings.orderSize,
        leverage: mergedSettings.leverage,
        strategy: mergedSettings.strategy,
        enableAutoTrading: mergedSettings.enableAutoTrading,
        enableNotifications: mergedSettings.enableNotifications,
        isCustomized: true,
      };

      saveSettings(settingsToSave);
      onClose();
      setHasChanges(false);
    }
  }, [symbol, mergedSettings, symbolSettings, saveSettings, onClose]);

  const handleReset = useCallback(() => {
    Alert.alert(
      'Reset cài đặt',
      `Bạn có chắc chắn muốn reset cài đặt về BotSettings cho ${symbol}?`,
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetSettings();
            setHasChanges(false);
          },
        },
      ],
    );
  }, [symbol, resetSettings]);

  const renderSectionButton = (
    sectionKey: string,
    title: string,
    icon: string,
  ) => (
    <TouchableOpacity
      key={sectionKey}
      onPress={() => handleSectionChange(sectionKey)}
      style={{
        backgroundColor:
          activeSection === sectionKey ? COLORS.primaryColor : 'transparent',
        paddingVertical: 12 * scaleH,
        paddingHorizontal: 16 * scaleH,
        borderRadius: 8 * scaleH,
        marginHorizontal: 4 * scaleH,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 100 * scaleH,
        position: 'relative',
      }}>
      <Text
        size={14}
        color={activeSection === sectionKey ? 'white' : COLORS.textDescription}
        font="medium">
        {title}
      </Text>
      {activeSection === sectionKey && (
        <View
          style={{
            position: 'absolute',
            bottom: -12 * scaleH,
            left: '50%',
            marginLeft: -4 * scaleH,
            width: 8 * scaleH,
            height: 8 * scaleH,
            borderRadius: 4 * scaleH,
            backgroundColor: COLORS.primaryColor,
          }}
        />
      )}
    </TouchableOpacity>
  );

  const renderRiskManagement = () => {
    if (!mergedSettings) return null;

    return (
      <ScrollView style={{flex: 1}} showsVerticalScrollIndicator={false}>
        <View style={{padding: 20 * scaleH}}>
          <View style={{marginBottom: 20 * scaleH}}>
            <Text font="bold" size={16} color="white" marginBottom={8 * scaleH}>
              Kích thước position tối đa
            </Text>
            <Text
              size={12}
              color={COLORS.textDescription}
              marginBottom={12 * scaleH}>
              Số tiền tối đa có thể đầu tư cho position này
            </Text>
            <SliderControl
              value={mergedSettings.maxPositionSize}
              onValueChange={value =>
                handleSettingChange('maxPositionSize', value)
              }
              minimumValue={1}
              maximumValue={1000}
              step={1}
              suffix=" USDT"
            />
          </View>

          <View style={{marginBottom: 20 * scaleH}}>
            <Text font="bold" size={16} color="white" marginBottom={8 * scaleH}>
              Thua lỗ hàng ngày tối đa
            </Text>
            <Text
              size={12}
              color={COLORS.textDescription}
              marginBottom={12 * scaleH}>
              Số tiền thua lỗ tối đa trong một ngày
            </Text>
            <SliderControl
              value={mergedSettings.maxDailyLoss}
              onValueChange={value =>
                handleSettingChange('maxDailyLoss', value)
              }
              minimumValue={10}
              maximumValue={1000}
              step={10}
              suffix=" USDT"
            />
          </View>

          <View style={{marginBottom: 20 * scaleH}}>
            <Text font="bold" size={16} color="white" marginBottom={8 * scaleH}>
              Stop Loss
            </Text>
            <Text
              size={12}
              color={COLORS.textDescription}
              marginBottom={12 * scaleH}>
              Phần trăm thua lỗ để tự động đóng position
            </Text>
            <SliderControl
              value={mergedSettings.stopLossPercentage}
              onValueChange={value =>
                handleSettingChange('stopLossPercentage', value)
              }
              minimumValue={0.5}
              maximumValue={10}
              step={0.1}
              suffix="%"
            />
          </View>

          <View style={{marginBottom: 20 * scaleH}}>
            <Text font="bold" size={16} color="white" marginBottom={8 * scaleH}>
              Take Profit
            </Text>
            <Text
              size={12}
              color={COLORS.textDescription}
              marginBottom={12 * scaleH}>
              Số lệnh Take Profit
            </Text>
            <SliderControl
              value={mergedSettings.takeProfitCount}
              onValueChange={value =>
                handleSettingChange('takeProfitCount', value)
              }
              minimumValue={1}
              maximumValue={20}
              step={1}
              suffix=" lệnh"
            />
          </View>
          <View style={{marginBottom: 20 * scaleH}}>
            <Text font="bold" size={16} color="white" marginBottom={8 * scaleH}>
              Take Profit Percentage
            </Text>
            <Text
              size={12}
              color={COLORS.textDescription}
              marginBottom={12 * scaleH}>
              Phần trăm lợi nhuận để tự động đóng position
            </Text>
            <SliderControl
              value={mergedSettings.takeProfitPercentage}
              onValueChange={value =>
                handleSettingChange('takeProfitPercentage', value)
              }
              minimumValue={0.5}
              maximumValue={20}
              step={0.5}
              suffix=" %"
            />
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderOrderSettings = () => {
    if (!mergedSettings) return null;

    return (
      <ScrollView style={{flex: 1}} showsVerticalScrollIndicator={false}>
        <View style={{padding: 20 * scaleH}}>
          <Text font="bold" size={20} color="white" marginBottom={24 * scaleH}>
            Cài đặt lệnh
          </Text>

          <View style={{marginBottom: 20 * scaleH}}>
            <Text font="bold" size={16} color="white" marginBottom={8 * scaleH}>
              Loại lệnh
            </Text>
            <RadioButton
              options={[
                {label: 'Market', value: 'market'},
                {label: 'Limit', value: 'limit'},
                {label: 'Stop', value: 'stop'},
              ]}
              value={mergedSettings.orderType}
              onValueChange={value => handleSettingChange('orderType', value)}
            />
          </View>

          <View style={{marginBottom: 20 * scaleH}}>
            <Text font="bold" size={16} color="white" marginBottom={8 * scaleH}>
              Kích thước lệnh
            </Text>
            <Text
              size={12}
              color={COLORS.textDescription}
              marginBottom={12 * scaleH}>
              Số tiền cho mỗi lệnh
            </Text>
            <SliderControl
              value={mergedSettings.orderSize}
              onValueChange={value => handleSettingChange('orderSize', value)}
              minimumValue={1}
              maximumValue={1000}
              step={1}
              suffix=" USDT"
            />
          </View>
          <View style={{marginBottom: 20 * scaleH}}>
            <Text font="bold" size={16} color="white" marginBottom={8 * scaleH}>
              Đòn bẩy
            </Text>
            <Text
              size={12}
              color={COLORS.textDescription}
              marginBottom={12 * scaleH}>
              Mức đòn bẩy cho trading
            </Text>
            <SliderControl
              value={mergedSettings.leverage}
              onValueChange={value => handleSettingChange('leverage', value)}
              minimumValue={1}
              maximumValue={100}
              step={1}
              suffix="x"
            />
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderStrategySettings = () => {
    if (!mergedSettings) return null;

    return (
      <ScrollView style={{flex: 1}} showsVerticalScrollIndicator={false}>
        <View style={{padding: 20 * scaleH}}>
          <Text font="bold" size={20} color="white" marginBottom={24 * scaleH}>
            Cài đặt chiến lược
          </Text>

          <View style={{marginBottom: 20 * scaleH}}>
            <Text font="bold" size={16} color="white" marginBottom={8 * scaleH}>
              Chiến lược
            </Text>
            <RadioButton
              options={[
                {label: 'Thủ công', value: 'manual'},
                {label: 'DCA', value: 'dca'},
                {label: 'Grid', value: 'grid'},
                {label: 'Martingale', value: 'martingale'},
              ]}
              value={mergedSettings.strategy}
              onValueChange={value => handleSettingChange('strategy', value)}
            />
          </View>

          <SwitchControl
            title="Tự động trading"
            value={mergedSettings.enableAutoTrading}
            onValueChange={value =>
              handleSettingChange('enableAutoTrading', value)
            }
            description="Cho phép bot tự động thực hiện lệnh"
          />

          <SwitchControl
            title="Thông báo"
            value={mergedSettings.enableNotifications}
            onValueChange={value =>
              handleSettingChange('enableNotifications', value)
            }
            description="Nhận thông báo về các sự kiện trading"
          />
        </View>
      </ScrollView>
    );
  };

  const renderContent = () => {
    // Show loading state
    if (loading) {
      return (
        <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
          <ActivityIndicator size="large" color={COLORS.primaryColor} />
          <Text
            color={COLORS.textDescription}
            size={16}
            marginTop={16 * scaleH}>
            Đang tải cài đặt...
          </Text>
        </View>
      );
    }

    // Show error state
    if (error) {
      return (
        <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
          <Text color={COLORS.warning} size={16} font="medium">
            Lỗi tải cài đặt
          </Text>
          <Text
            color={COLORS.textDescription}
            size={14}
            marginTop={8 * scaleH}
            center>
            {error}
          </Text>
          <TouchableOpacity
            onPress={loadSettings}
            style={{
              backgroundColor: COLORS.primaryColor,
              paddingHorizontal: 16 * scaleH,
              paddingVertical: 8 * scaleH,
              borderRadius: 6 * scaleH,
              marginTop: 16 * scaleH,
            }}>
            <Text color="white" size={14} font="medium">
              Thử lại
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    // Show content based on active section
    switch (activeSection) {
      case 'risk':
        return renderRiskManagement();
      case 'order':
        return renderOrderSettings();
      case 'strategy':
        return renderStrategySettings();
      default:
        return renderRiskManagement();
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet">
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <LayoutContainer noBottomSafeArea>
          {/* Header */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 16 * scaleH,
              paddingVertical: 12 * scaleH,
              borderBottomWidth: 1,
              borderBottomColor: COLORS.darkerColor,
            }}>
            <View style={{flexDirection: 'row', alignItems: 'center', flex: 1}}>
              <TouchableOpacity onPress={onClose}>
                <ArrowLeft />
              </TouchableOpacity>

              <View
                style={{
                  paddingHorizontal: 16 * scaleH,
                  justifyContent: 'flex-start',
                }}>
                <View style={{alignItems: 'flex-start'}}>
                  <Text font="bold" size={18} color="white">
                    Cài đặt {symbol}
                  </Text>
                  {isCustomized && (
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'flex-start',
                        marginTop: 4 * scaleH,
                      }}>
                      <View
                        style={{
                          width: 6 * scaleH,
                          height: 6 * scaleH,
                          borderRadius: 3 * scaleH,
                          backgroundColor: COLORS.textGreen,
                          marginRight: 4 * scaleH,
                        }}
                      />
                      <Text size={12} color={COLORS.textGreen}>
                        Đã tùy chỉnh
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </View>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12 * scaleH,
              }}>
              <TouchableOpacity onPress={handleReset}>
                <Text size={14} color={COLORS.warning} font="medium">
                  Reset
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleSave}
                disabled={!hasChanges}
                style={{
                  backgroundColor: hasChanges
                    ? COLORS.primaryColor
                    : COLORS.inputPlaceHolder,
                  paddingHorizontal: 12 * scaleH,
                  paddingVertical: 6 * scaleH,
                  borderRadius: 6 * scaleH,
                }}>
                <Text size={14} color="white" font="medium">
                  Lưu
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Top Navigation Bar */}
          <View
            style={{
              backgroundColor: COLORS.darkerColor,
              paddingHorizontal: 16 * scaleH,
              paddingVertical: 12 * scaleH,
              paddingBottom: 20 * scaleH,
              borderBottomWidth: 1,
              borderBottomColor: COLORS.inputPlaceHolder,
            }}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              {renderSectionButton('risk', 'Quản lý rủi ro', 'shield')}
              {renderSectionButton('order', 'Cài đặt lệnh', 'order')}
              {renderSectionButton('strategy', 'Chiến lược', 'strategy')}
            </ScrollView>
          </View>

          {/* Content */}
          <Animated.View style={{flex: 1, opacity: fadeAnim}}>
            {renderContent()}
          </Animated.View>
        </LayoutContainer>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default SymbolSettings;
