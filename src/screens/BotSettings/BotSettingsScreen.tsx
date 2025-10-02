import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
} from 'react-native';
import Slider from 'react-native-slider';

import {SafeAreaView} from 'react-native-safe-area-context';

import ArrowLeft from '../../components/svg/ArrowLeft';
import {scaleH, scaleW} from '../../utils/dimensions';
import {COLORS} from '../../constants/theme';
import {ChipInput} from '../../components/SettingsComponents/ChipInput';
import {StepperInput} from '../../components/SettingsComponents/StepperInput';
import {PairsList} from '../../components/SettingsComponents/PairsList';
import {TakeProfitCard} from '../../components/SettingsComponents/TakeProfitCard';
import {RootStackScreenProps} from '../../../@types/navigation';

const THEME = {
  background: '#1A1A1A',
  cardBackground: '#2A2A2A',
  primary: '#00C2A8',
  accent: '#FFD54F',
  text: '#FFFFFF',
  textSecondary: '#B0B0B0',
  border: '#3A3A3A',
  success: '#4CAF50',
  error: '#F44336',
};

interface AccordionSectionProps {
  title: string;
  icon: string;
  children: React.ReactNode;
  isExpanded: boolean;
  onToggle: () => void;
}

const AccordionSection: React.FC<AccordionSectionProps> = ({
  title,
  children,
  isExpanded,
  onToggle,
}) => {
  return (
    <View style={styles.accordionContainer}>
      <TouchableOpacity style={styles.accordionHeader} onPress={onToggle}>
        <View style={styles.accordionTitleContainer}>
          <View style={styles.iconContainer}>
            <Text style={styles.iconText}>⚙️</Text>
          </View>
          <Text style={styles.accordionTitle}>{title}</Text>
        </View>
        <Text style={[styles.chevron, isExpanded && styles.chevronExpanded]}>
          ▼
        </Text>
      </TouchableOpacity>

      {isExpanded && <View style={styles.accordionContent}>{children}</View>}
    </View>
  );
};

interface SettingItemProps {
  label: string;
  description?: string;
  children: React.ReactNode;
}

const SettingItem: React.FC<SettingItemProps> = ({
  label,
  description,
  children,
}) => {
  return (
    <View style={styles.settingItem}>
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

interface SliderControlProps {
  value: number;
  onValueChange: (value: number) => void;
  minimumValue: number;
  maximumValue: number;
  step?: number;
  suffix?: string;
}

const SliderControl: React.FC<SliderControlProps> = ({
  value,
  onValueChange,
  minimumValue,
  maximumValue,
  step = 1,
  suffix = '',
}) => {
  return (
    <View style={styles.sliderContainer}>
      <Slider
        style={styles.slider}
        value={value}
        onValueChange={onValueChange}
        minimumValue={minimumValue}
        maximumValue={maximumValue}
        step={step}
        minimumTrackTintColor={THEME.primary}
        maximumTrackTintColor={THEME.border}
        thumbStyle={{
          backgroundColor: THEME.accent,
          width: 20,
          height: 20,
        }}
      />
      <Text style={styles.sliderValue}>
        {Math.round(value * 100) / 100}
        {suffix}
      </Text>
    </View>
  );
};

interface NumericInputProps {
  value: number;
  onValueChange: (value: number) => void;
  placeholder?: string;
  suffix?: string;
}

const NumericInput: React.FC<NumericInputProps> = ({
  value,
  onValueChange,
  placeholder,
  suffix = '',
}) => {
  return (
    <View style={styles.numericInputContainer}>
      <TextInput
        style={styles.numericInput}
        value={value.toString()}
        onChangeText={text => {
          const numValue = parseFloat(text) || 0;
          onValueChange(numValue);
        }}
        placeholder={placeholder}
        placeholderTextColor={THEME.textSecondary}
        keyboardType="numeric"
      />
      {suffix && <Text style={styles.inputSuffix}>{suffix}</Text>}
    </View>
  );
};

interface DropdownProps {
  value: string;
  options: string[];
  onValueChange: (value: string) => void;
}

const Dropdown: React.FC<DropdownProps> = ({value, options, onValueChange}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <View style={styles.dropdownContainer}>
      <TouchableOpacity
        style={styles.dropdownButton}
        onPress={() => setIsOpen(!isOpen)}>
        <Text style={styles.dropdownText}>{value}</Text>
        <Text style={[styles.chevron, isOpen && styles.chevronExpanded]}>
          ▼
        </Text>
      </TouchableOpacity>

      {isOpen && (
        <View style={styles.dropdownMenu}>
          {options.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={styles.dropdownOption}
              onPress={() => {
                onValueChange(option);
                setIsOpen(false);
              }}>
              <Text style={styles.dropdownOptionText}>{option}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

const BotSettingsScreen: React.FC<RootStackScreenProps<'Setting'>> = ({
  navigation,
}) => {
  // State for tab navigation
  const [activeTab, setActiveTab] = useState('risk');

  // State for accordion sections
  const [expandedSections, setExpandedSections] = useState({
    risk: true,
    order: false,
    strategy: false,
    pairs: false,
    alerts: false,
  });

  // State for Risk Management
  const [riskRewardRatio, setRiskRewardRatio] = useState(2.0);
  const [riskPerTrade, setRiskPerTrade] = useState(2);
  const [maxDrawdown, setMaxDrawdown] = useState(15);
  const [maxOrdersPerDay, setMaxOrdersPerDay] = useState(10);
  const [trailingStop, setTrailingStop] = useState(false);
  const [trailingStepPercent, setTrailingStepPercent] = useState(0.5);
  const [breakEven, setBreakEven] = useState(false);
  const [breakEvenTriggerRR, setBreakEvenTriggerRR] = useState(1.5);

  // State for Order Settings
  const [volumeMode, setVolumeMode] = useState('% Balance');
  const [fixedVolume, setFixedVolume] = useState(100);
  const [percentAllocation, setPercentAllocation] = useState(5);
  const [leverage, setLeverage] = useState(10);
  const [orderType, setOrderType] = useState('Market');
  const [takeProfitLevels, setTakeProfitLevels] = useState([
    {id: '1', percent: 25, ratio: 1.5},
    {id: '2', percent: 50, ratio: 2.0},
  ]);

  // State for Strategy
  const [mainTimeframe, setMainTimeframe] = useState('1h');
  const [emaSettings, setEmaSettings] = useState([34, 89, 200]);
  const [rsiPeriod, setRsiPeriod] = useState(14);
  const [rsiOverbought, setRsiOverbought] = useState(70);
  const [rsiOversold, setRsiOversold] = useState(30);
  const [adxPeriod, setAdxPeriod] = useState(14);
  const [adxThreshold, setAdxThreshold] = useState(25);
  const [volumeBreakout, setVolumeBreakout] = useState(true);
  const [avoidSideway, setAvoidSideway] = useState(true);
  const [multiTimeframe, setMultiTimeframe] = useState(false);
  const [tradingMode, setTradingMode] = useState('Swing');

  // State for Trading Pairs
  const [whitelist, setWhitelist] = useState(['BTCUSDT', 'ETHUSDT', 'ADAUSDT']);
  const [blacklist, setBlacklist] = useState(['DOGEUSDT']);
  const [maxConcurrentPositions, setMaxConcurrentPositions] = useState(5);

  // State for Alerts & Monitoring
  const [telegramAlerts, setTelegramAlerts] = useState(false);
  const [botToken, setBotToken] = useState('');
  const [chatId, setChatId] = useState('');
  const [discordAlerts, setDiscordAlerts] = useState(false);
  const [discordWebhook, setDiscordWebhook] = useState('');
  const [saveTrades, setSaveTrades] = useState(true);
  const [saveBacktest, setSaveBacktest] = useState(true);
  const [autoPause, setAutoPause] = useState(false);
  const [newsKeywords, setNewsKeywords] = useState(['FOMC', 'CPI', 'NFP']);

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const tabs = [
    {id: 'risk', icon: '🛡️', label: 'Risk'},
    {id: 'order', icon: '💰', label: 'Order'},
    {id: 'strategy', icon: '📈', label: 'Strategy'},
    {id: 'pairs', icon: '💱', label: 'Pairs'},
    {id: 'alerts', icon: '🔔', label: 'Alerts'},
  ];

  const renderTabNavigation = () => (
    <View style={styles.tabContainer}>
      {tabs.map(tab => (
        <TouchableOpacity
          key={tab.id}
          style={[
            styles.tabButton,
            activeTab === tab.id && styles.tabButtonActive,
          ]}
          onPress={() => setActiveTab(tab.id)}>
          <Text style={styles.tabIcon}>{tab.icon}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderRiskManagement = () => (
    <View style={styles.sectionContainer}>
      <SettingItem label="Risk:Reward Ratio">
        <NumericInput
          value={riskRewardRatio}
          onValueChange={setRiskRewardRatio}
          placeholder="2.0"
        />
      </SettingItem>

      <SettingItem
        label="Risk per Trade"
        description={`${riskPerTrade}% of balance`}>
        <SliderControl
          value={riskPerTrade}
          onValueChange={setRiskPerTrade}
          minimumValue={0.1}
          maximumValue={10}
          step={0.1}
          suffix="%"
        />
      </SettingItem>

      <SettingItem
        label="Max Drawdown"
        description={`${maxDrawdown}% maximum loss`}>
        <SliderControl
          value={maxDrawdown}
          onValueChange={setMaxDrawdown}
          minimumValue={5}
          maximumValue={50}
          step={1}
          suffix="%"
        />
      </SettingItem>

      <SettingItem label="Max Orders Per Day">
        <StepperInput
          value={maxOrdersPerDay}
          onValueChange={setMaxOrdersPerDay}
          minimumValue={1}
          maximumValue={50}
          step={1}
        />
      </SettingItem>

      <SettingItem label="Trailing Stop">
        <Switch
          value={trailingStop}
          onValueChange={setTrailingStop}
          trackColor={{false: THEME.border, true: THEME.primary}}
          thumbColor={trailingStop ? THEME.accent : THEME.textSecondary}
          style={styles.switchButton}
          style={styles.switchButton}
          style={styles.switchButton}
        />
      </SettingItem>

      {trailingStop && (
        <SettingItem label="Step Percent" description="Auto-adjust stop loss">
          <SliderControl
            value={trailingStepPercent}
            onValueChange={setTrailingStepPercent}
            minimumValue={0.1}
            maximumValue={2}
            step={0.1}
            suffix="%"
          />
        </SettingItem>
      )}

      <SettingItem label="Break-even">
        <Switch
          value={breakEven}
          onValueChange={setBreakEven}
          trackColor={{false: THEME.border, true: THEME.primary}}
          thumbColor={breakEven ? THEME.accent : THEME.textSecondary}
          style={styles.switchButton}
          style={styles.switchButton}
        />
      </SettingItem>

      {breakEven && (
        <SettingItem label="Trigger R:R" description="Move SL to entry">
          <NumericInput
            value={breakEvenTriggerRR}
            onValueChange={setBreakEvenTriggerRR}
            placeholder="1.5"
          />
        </SettingItem>
      )}
    </View>
  );

  const renderOrderSettings = () => (
    <View style={styles.sectionContainer}>
      <SettingItem label="Volume Mode">
        <Dropdown
          value={volumeMode}
          options={['Fixed', '% Balance']}
          onValueChange={setVolumeMode}
        />
      </SettingItem>

      {volumeMode === 'Fixed' ? (
        <SettingItem label="Fixed Volume">
          <NumericInput
            value={fixedVolume}
            onValueChange={setFixedVolume}
            placeholder="100"
            suffix="USDT"
          />
        </SettingItem>
      ) : (
        <SettingItem
          label="Percent Allocation"
          description={`${percentAllocation}% of balance`}>
          <SliderControl
            value={percentAllocation}
            onValueChange={setPercentAllocation}
            minimumValue={1}
            maximumValue={20}
            step={1}
            suffix="%"
          />
        </SettingItem>
      )}

      <SettingItem label="Leverage">
        <NumericInput
          value={leverage}
          onValueChange={setLeverage}
          placeholder="10"
          suffix="x"
        />
      </SettingItem>

      <SettingItem label="Order Type">
        <Dropdown
          value={orderType}
          options={['Market', 'Limit', 'Stop-Limit']}
          onValueChange={setOrderType}
        />
      </SettingItem>

      <SettingItem label="Partial Take Profits">
        <TakeProfitCard
          levels={takeProfitLevels}
          onLevelsChange={setTakeProfitLevels}
        />
      </SettingItem>
    </View>
  );

  const renderStrategy = () => (
    <View style={styles.sectionContainer}>
      <SettingItem label="Main Timeframe">
        <Dropdown
          value={mainTimeframe}
          options={['15m', '1h', '4h', '1d']}
          onValueChange={setMainTimeframe}
        />
      </SettingItem>

      <SettingItem label="EMA Settings">
        <ChipInput
          chips={emaSettings.map(String)}
          onChipsChange={chips => setEmaSettings(chips.map(Number))}
          placeholder="Enter EMA period..."
          addButtonText="Add"
        />
      </SettingItem>

      <SettingItem label="RSI Period">
        <NumericInput
          value={rsiPeriod}
          onValueChange={setRsiPeriod}
          placeholder="14"
        />
      </SettingItem>

      <SettingItem label="RSI Overbought">
        <NumericInput
          value={rsiOverbought}
          onValueChange={setRsiOverbought}
          placeholder="70"
        />
      </SettingItem>

      <SettingItem label="RSI Oversold">
        <NumericInput
          value={rsiOversold}
          onValueChange={setRsiOversold}
          placeholder="30"
        />
      </SettingItem>

      <SettingItem label="ADX Period">
        <NumericInput
          value={adxPeriod}
          onValueChange={setAdxPeriod}
          placeholder="14"
        />
      </SettingItem>

      <SettingItem label="ADX Threshold">
        <NumericInput
          value={adxThreshold}
          onValueChange={setAdxThreshold}
          placeholder="25"
        />
      </SettingItem>

      <SettingItem label="Volume Breakout">
        <Switch
          value={volumeBreakout}
          onValueChange={setVolumeBreakout}
          trackColor={{false: THEME.border, true: THEME.primary}}
          thumbColor={volumeBreakout ? THEME.accent : THEME.textSecondary}
          style={styles.switchButton}
          style={styles.switchButton}
        />
      </SettingItem>

      <SettingItem label="Avoid Sideway">
        <Switch
          value={avoidSideway}
          onValueChange={setAvoidSideway}
          trackColor={{false: THEME.border, true: THEME.primary}}
          thumbColor={avoidSideway ? THEME.accent : THEME.textSecondary}
          style={styles.switchButton}
          style={styles.switchButton}
        />
      </SettingItem>

      <SettingItem label="Multi-timeframe Confirmation">
        <Switch
          value={multiTimeframe}
          onValueChange={setMultiTimeframe}
          trackColor={{false: THEME.border, true: THEME.primary}}
          thumbColor={multiTimeframe ? THEME.accent : THEME.textSecondary}
          style={styles.switchButton}
          style={styles.switchButton}
        />
      </SettingItem>

      <SettingItem label="Trading Mode">
        <Dropdown
          value={tradingMode}
          options={['Scalping', 'Swing', 'Trend-follow']}
          onValueChange={setTradingMode}
        />
      </SettingItem>
    </View>
  );

  const renderTradingPairs = () => (
    <View style={styles.sectionContainer}>
      <SettingItem label="Max Concurrent Positions">
        <StepperInput
          value={maxConcurrentPositions}
          onValueChange={setMaxConcurrentPositions}
          minimumValue={1}
          maximumValue={20}
          step={1}
        />
      </SettingItem>

      <PairsList
        title="Whitelist Pairs"
        type="whitelist"
        pairs={whitelist}
        onPairsChange={setWhitelist}
        placeholder="Enter pair (e.g., BTCUSDT)"
      />

      <PairsList
        title="Blacklist Pairs"
        type="blacklist"
        pairs={blacklist}
        onPairsChange={setBlacklist}
        placeholder="Enter pair to exclude"
      />
    </View>
  );

  const renderAlerts = () => (
    <View style={styles.sectionContainer}>
      <SettingItem label="Telegram Alerts">
        <Switch
          value={telegramAlerts}
          onValueChange={setTelegramAlerts}
          trackColor={{false: THEME.border, true: THEME.primary}}
          thumbColor={telegramAlerts ? THEME.accent : THEME.textSecondary}
          style={styles.switchButton}
          style={styles.switchButton}
        />
      </SettingItem>

      {telegramAlerts && (
        <>
          <SettingItem label="Bot Token">
            <View style={styles.textInputContainer}>
              <TextInput
                style={styles.textInputStyle}
                value={botToken}
                onChangeText={setBotToken}
                placeholder="Enter Telegram bot token"
                placeholderTextColor={THEME.textSecondary}
              />
            </View>
          </SettingItem>

          <SettingItem label="Chat ID">
            <View style={styles.textInputContainer}>
              <TextInput
                style={styles.textInputStyle}
                value={chatId}
                onChangeText={setChatId}
                placeholder="Enter chat ID"
                placeholderTextColor={THEME.textSecondary}
              />
            </View>
          </SettingItem>
        </>
      )}

      <SettingItem label="Discord Alerts">
        <Switch
          value={discordAlerts}
          onValueChange={setDiscordAlerts}
          trackColor={{false: THEME.border, true: THEME.primary}}
          thumbColor={discordAlerts ? THEME.accent : THEME.textSecondary}
          style={styles.switchButton}
          style={styles.switchButton}
        />
      </SettingItem>

      {discordAlerts && (
        <SettingItem label="Discord Webhook">
          <View style={styles.textInputContainer}>
            <TextInput
              style={styles.textInputStyle}
              value={discordWebhook}
              onChangeText={setDiscordWebhook}
              placeholder="Enter Discord webhook URL"
              placeholderTextColor={THEME.textSecondary}
            />
          </View>
        </SettingItem>
      )}

      <SettingItem label="Save Trades">
        <Switch
          value={saveTrades}
          onValueChange={setSaveTrades}
          trackColor={{false: THEME.border, true: THEME.primary}}
          thumbColor={saveTrades ? THEME.accent : THEME.textSecondary}
          style={styles.switchButton}
          style={styles.switchButton}
        />
      </SettingItem>

      <SettingItem label="Save Backtest">
        <Switch
          value={saveBacktest}
          onValueChange={setSaveBacktest}
          trackColor={{false: THEME.border, true: THEME.primary}}
          thumbColor={saveBacktest ? THEME.accent : THEME.textSecondary}
          style={styles.switchButton}
          style={styles.switchButton}
        />
      </SettingItem>

      <SettingItem label="Auto Pause">
        <Switch
          value={autoPause}
          onValueChange={setAutoPause}
          trackColor={{false: THEME.border, true: THEME.primary}}
          thumbColor={autoPause ? THEME.accent : THEME.textSecondary}
          style={styles.switchButton}
          style={styles.switchButton}
        />
      </SettingItem>

      {autoPause && (
        <SettingItem label="News Keywords">
          <ChipInput
            chips={newsKeywords}
            onChipsChange={setNewsKeywords}
            placeholder="Enter news keyword..."
            addButtonText="Add"
          />
        </SettingItem>
      )}
    </View>
  );

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case 'risk':
        return renderRiskManagement();
      case 'order':
        return renderOrderSettings();
      case 'strategy':
        return renderStrategy();
      case 'pairs':
        return renderTradingPairs();
      case 'alerts':
        return renderAlerts();
      default:
        return renderRiskManagement();
    }
  };

  const handleSave = () => {
    Alert.alert('Thành công', 'Cài đặt đã được lưu!');
  };

  const handleReset = () => {
    Alert.alert(
      'Xác nhận',
      'Bạn có chắc chắn muốn khôi phục cài đặt mặc định?',
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Khôi phục',
          onPress: () => {
            // Reset all values to defaults
            setRiskRewardRatio(2.0);
            setRiskPerTrade(2);
            setMaxDrawdown(15);
            // ... reset other values
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <ArrowLeft />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Configuration</Text>
            <Text style={styles.headerSubtitle}>Bot Settings</Text>
          </View>
        </View>
      </View>

      {renderTabNavigation()}

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderActiveTabContent()}
      </ScrollView>

      {/* Bottom Buttons */}
      <View style={styles.bottomButtons}>
        <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
          <Text style={styles.resetButtonText}>Reset Defaults</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save Settings</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20 * scaleW,
    paddingVertical: 16 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  backButton: {
    marginRight: 16 * scaleW,
    padding: 8 * scaleW,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    width: 50 * scaleW,
    height: 50 * scaleW,
    borderRadius: 25 * scaleW,
    backgroundColor: THEME.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12 * scaleW,
  },
  headerIconText: {
    fontSize: 20 * scaleW,
  },
  headerTitle: {
    fontSize: 18 * scaleW,
    fontWeight: 'bold',
    color: THEME.text,
  },
  headerSubtitle: {
    fontSize: 14 * scaleW,
    color: THEME.textSecondary,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20 * scaleW,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: THEME.cardBackground,
    marginHorizontal: 20 * scaleW,
    marginVertical: 16 * scaleH,
    borderRadius: 12 * scaleW,
    padding: 4 * scaleW,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12 * scaleH,
    paddingHorizontal: 8 * scaleW,
    borderRadius: 8 * scaleW,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabButtonActive: {
    backgroundColor: THEME.primary,
  },
  tabIcon: {
    fontSize: 20 * scaleW,
  },
  sectionContainer: {
    backgroundColor: THEME.cardBackground,
    borderRadius: 12 * scaleW,
    padding: 16 * scaleW,
    marginBottom: 16 * scaleH,
  },
  switchButton: {
    transform: [{scaleX: 0.9}, {scaleY: 0.9}],
  },
  accordionContainer: {
    marginVertical: 8 * scaleH,
    backgroundColor: THEME.cardBackground,
    borderRadius: 12 * scaleW,
    overflow: 'hidden',
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16 * scaleW,
  },
  accordionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 40 * scaleW,
    height: 40 * scaleW,
    borderRadius: 20 * scaleW,
    backgroundColor: THEME.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12 * scaleW,
  },
  iconText: {
    fontSize: 16 * scaleW,
  },
  accordionTitle: {
    fontSize: 16 * scaleW,
    fontWeight: '600',
    color: THEME.text,
  },
  chevron: {
    fontSize: 12 * scaleW,
    color: THEME.textSecondary,
    transform: [{rotate: '0deg'}],
  },
  chevronExpanded: {
    transform: [{rotate: '180deg'}],
  },
  accordionContent: {
    paddingHorizontal: 16 * scaleW,
    paddingBottom: 16 * scaleH,
  },
  settingItem: {
    marginBottom: 20 * scaleH,
  },
  settingLabel: {
    marginBottom: 8 * scaleH,
  },
  labelText: {
    fontSize: 14 * scaleW,
    fontWeight: '500',
    color: THEME.text,
    marginBottom: 4 * scaleH,
  },
  descriptionText: {
    fontSize: 12 * scaleW,
    color: THEME.textSecondary,
  },
  settingControl: {
    // Control wrapper
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  slider: {
    flex: 1,
    height: 40 * scaleH,
  },
  sliderValue: {
    fontSize: 14 * scaleW,
    color: THEME.accent,
    fontWeight: '600',
    marginLeft: 12 * scaleW,
    minWidth: 50 * scaleW,
    textAlign: 'right',
  },
  numericInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.border,
    borderRadius: 8 * scaleW,
    paddingHorizontal: 12 * scaleW,
    height: 44 * scaleH,
  },
  numericInput: {
    flex: 1,
    fontSize: 14 * scaleW,
    color: THEME.text,
  },
  inputSuffix: {
    fontSize: 14 * scaleW,
    color: THEME.textSecondary,
    marginLeft: 8 * scaleW,
  },
  dropdownContainer: {
    position: 'relative',
  },
  dropdownButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: THEME.border,
    borderRadius: 8 * scaleW,
    paddingHorizontal: 12 * scaleW,
    height: 44 * scaleH,
  },
  dropdownText: {
    fontSize: 14 * scaleW,
    color: THEME.text,
  },
  dropdownMenu: {
    position: 'absolute',
    top: 48 * scaleH,
    left: 0,
    right: 0,
    backgroundColor: THEME.cardBackground,
    borderRadius: 8 * scaleW,
    borderWidth: 1,
    borderColor: THEME.border,
    zIndex: 1000,
  },
  dropdownOption: {
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 12 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  dropdownOptionText: {
    fontSize: 14 * scaleW,
    color: THEME.text,
  },
  textInputContainer: {
    backgroundColor: THEME.border,
    borderRadius: 8 * scaleW,
    paddingHorizontal: 12 * scaleW,
    height: 44 * scaleH,
    justifyContent: 'center',
  },
  textInputStyle: {
    fontSize: 14 * scaleW,
    color: THEME.text,
  },
  bottomButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20 * scaleW,
    paddingVertical: 16 * scaleH,
    borderTopWidth: 1,
    borderTopColor: THEME.border,
    gap: 12 * scaleW,
  },
  resetButton: {
    flex: 1,
    backgroundColor: THEME.border,
    borderRadius: 12 * scaleW,
    paddingVertical: 16 * scaleH,
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 16 * scaleW,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  saveButton: {
    flex: 1,
    backgroundColor: THEME.primary,
    borderRadius: 12 * scaleW,
    paddingVertical: 16 * scaleH,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16 * scaleW,
    fontWeight: '600',
    color: THEME.background,
  },
});

export default BotSettingsScreen;
