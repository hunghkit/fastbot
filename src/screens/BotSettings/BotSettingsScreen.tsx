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
import Svg, {Defs, LinearGradient, Stop, Rect} from 'react-native-svg';

import {COLORS} from '../../constants/theme';

import ArrowLeft from '../../components/svg/ArrowLeft';
import {scaleH, scaleW} from '../../utils/dimensions';
import {ChipInput} from '../../components/SettingsComponents/ChipInput';
import {StepperInput} from '../../components/SettingsComponents/StepperInput';
import {PairsList} from '../../components/SettingsComponents/PairsList';
import {TakeProfitCard} from '../../components/SettingsComponents/TakeProfitCard';
import {RootStackScreenProps} from '../../../@types/navigation';
import {SettingItem} from './components/SettingItem';
import LayoutContainer from '../../components/Layout/LayoutContainer';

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
        minimumTrackTintColor={COLORS.buttonColor}
        maximumTrackTintColor={COLORS.inputPlaceHolder}
        thumbStyle={{
          backgroundColor: COLORS.textYellow,
          width: 20,
          height: 20,
          shadowColor: COLORS.textYellow,
          shadowOffset: {
            width: 0,
            height: 2,
          },
          shadowOpacity: 0.3,
          shadowRadius: 3,
          elevation: 4,
        }}
        trackStyle={{
          height: 10,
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
        placeholderTextColor={COLORS.inputPlaceHolder}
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

      <SettingItem label="Trailing Stop" row>
        <Switch
          value={trailingStop}
          onValueChange={setTrailingStop}
          trackColor={{
            false: COLORS.inputPlaceHolder,
            true: COLORS.buttonColor,
          }}
          thumbColor={
            trailingStop ? COLORS.textYellow : COLORS.inputPlaceHolder
          }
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

      <SettingItem label="Break-even" row>
        <Switch
          value={breakEven}
          onValueChange={setBreakEven}
          trackColor={{
            false: COLORS.inputPlaceHolder,
            true: COLORS.buttonColor,
          }}
          thumbColor={breakEven ? COLORS.textYellow : COLORS.inputPlaceHolder}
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

      <SettingItem label="Volume Breakout" row>
        <Switch
          value={volumeBreakout}
          onValueChange={setVolumeBreakout}
          trackColor={{
            false: COLORS.inputPlaceHolder,
            true: COLORS.buttonColor,
          }}
          thumbColor={
            volumeBreakout ? COLORS.textYellow : COLORS.inputPlaceHolder
          }
          style={styles.switchButton}
        />
      </SettingItem>

      <SettingItem label="Avoid Sideway" row>
        <Switch
          value={avoidSideway}
          onValueChange={setAvoidSideway}
          trackColor={{
            false: COLORS.inputPlaceHolder,
            true: COLORS.buttonColor,
          }}
          thumbColor={
            avoidSideway ? COLORS.textYellow : COLORS.inputPlaceHolder
          }
          style={styles.switchButton}
        />
      </SettingItem>

      <SettingItem label="Multi-timeframe Confirmation" row>
        <Switch
          value={multiTimeframe}
          onValueChange={setMultiTimeframe}
          trackColor={{
            false: COLORS.inputPlaceHolder,
            true: COLORS.buttonColor,
          }}
          thumbColor={
            multiTimeframe ? COLORS.textYellow : COLORS.inputPlaceHolder
          }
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
      <SettingItem label="Telegram Alerts" row>
        <Switch
          value={telegramAlerts}
          onValueChange={setTelegramAlerts}
          trackColor={{
            false: COLORS.inputPlaceHolder,
            true: COLORS.buttonColor,
          }}
          thumbColor={
            telegramAlerts ? COLORS.textYellow : COLORS.inputPlaceHolder
          }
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
                placeholderTextColor={COLORS.inputPlaceHolder}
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
                placeholderTextColor={COLORS.inputPlaceHolder}
              />
            </View>
          </SettingItem>
        </>
      )}

      <SettingItem label="Discord Alerts" row>
        <Switch
          value={discordAlerts}
          onValueChange={setDiscordAlerts}
          trackColor={{
            false: COLORS.inputPlaceHolder,
            true: COLORS.buttonColor,
          }}
          thumbColor={
            discordAlerts ? COLORS.textYellow : COLORS.inputPlaceHolder
          }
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
              placeholderTextColor={COLORS.inputPlaceHolder}
            />
          </View>
        </SettingItem>
      )}

      <SettingItem label="Save Trades" row>
        <Switch
          value={saveTrades}
          onValueChange={setSaveTrades}
          trackColor={{
            false: COLORS.inputPlaceHolder,
            true: COLORS.buttonColor,
          }}
          thumbColor={saveTrades ? COLORS.textYellow : COLORS.inputPlaceHolder}
          style={styles.switchButton}
        />
      </SettingItem>

      <SettingItem label="Save Backtest" row>
        <Switch
          value={saveBacktest}
          onValueChange={setSaveBacktest}
          trackColor={{
            false: COLORS.inputPlaceHolder,
            true: COLORS.buttonColor,
          }}
          thumbColor={
            saveBacktest ? COLORS.textYellow : COLORS.inputPlaceHolder
          }
          style={styles.switchButton}
        />
      </SettingItem>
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
    <LayoutContainer style={styles.container}>
      <Svg style={StyleSheet.absoluteFillObject} width="100%" height="100%">
        <Defs>
          <LinearGradient
            id="backgroundGradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%">
            <Stop offset="0%" stopColor="#0A0A0A" />
            <Stop offset="50%" stopColor="#1A1A1A" />
            <Stop offset="100%" stopColor="#0A0A0A" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#backgroundGradient)" />
      </Svg>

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
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={handleSave}>
            <Text style={styles.headerSaveText}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>

      {renderTabNavigation()}

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderActiveTabContent()}
      </ScrollView>
    </LayoutContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20 * scaleW,
    paddingVertical: 16 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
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
    backgroundColor: COLORS.primaryColor,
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
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 14 * scaleW,
    color: COLORS.textDescription,
  },
  headerRight: {
    marginLeft: 'auto',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.buttonColor,
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 8 * scaleH,
    borderRadius: 8 * scaleW,
  },
  headerSaveText: {
    color: COLORS.darkerColor,
    fontSize: 14 * scaleW,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20 * scaleW,
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 16 * scaleH,
    padding: 4 * scaleW,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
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
    backgroundColor: COLORS.buttonColor,
  },
  tabIcon: {
    fontSize: 20 * scaleW,
  },
  sectionContainer: {
    borderRadius: 12 * scaleW,
    padding: 16 * scaleW,
    marginBottom: 16 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.darkColor,
  },
  switchButton: {
    transform: [{scaleX: 0.9}, {scaleY: 0.9}],
  },
  accordionContainer: {
    marginVertical: 8 * scaleH,
    backgroundColor: COLORS.darkColor,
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
    backgroundColor: COLORS.primaryColor + '20',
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
    color: COLORS.text,
  },
  chevron: {
    fontSize: 12 * scaleW,
    color: COLORS.inputPlaceHolder,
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
    color: COLORS.textGreen,
    marginBottom: 4 * scaleH,
  },
  descriptionText: {
    fontSize: 12 * scaleW,
    color: COLORS.textDescription,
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
    color: COLORS.textYellow,
    fontWeight: '600',
    marginLeft: 12 * scaleW,
    minWidth: 50 * scaleW,
    textAlign: 'right',
  },
  numericInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.inputPlaceHolder,
    borderRadius: 8 * scaleW,
    paddingHorizontal: 12 * scaleW,
    height: 44 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  numericInput: {
    flex: 1,
    fontSize: 14 * scaleW,
    color: COLORS.text,
  },
  inputSuffix: {
    fontSize: 14 * scaleW,
    color: COLORS.inputPlaceHolder,
    marginLeft: 8 * scaleW,
  },
  dropdownContainer: {
    position: 'relative',
  },
  dropdownButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.inputPlaceHolder,
    borderRadius: 8 * scaleW,
    paddingHorizontal: 12 * scaleW,
    height: 44 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dropdownText: {
    fontSize: 14 * scaleW,
    color: COLORS.text,
  },
  dropdownMenu: {
    position: 'absolute',
    top: 48 * scaleH,
    left: 0,
    right: 0,
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleW,
    borderWidth: 1,
    borderColor: COLORS.border,
    zIndex: 1000,
  },
  dropdownOption: {
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 12 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  dropdownOptionText: {
    fontSize: 14 * scaleW,
    color: COLORS.text,
  },
  textInputContainer: {
    backgroundColor: COLORS.inputPlaceHolder,
    borderRadius: 8 * scaleW,
    paddingHorizontal: 12 * scaleW,
    height: 44 * scaleH,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  textInputStyle: {
    fontSize: 14 * scaleW,
    color: COLORS.text,
  },
  bottomButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20 * scaleW,
    paddingVertical: 16 * scaleH,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 12 * scaleW,
    backgroundColor: COLORS.darkerColor,
  },
  resetButton: {
    flex: 1,
    backgroundColor: COLORS.border,
    borderRadius: 12 * scaleW,
    paddingVertical: 16 * scaleH,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  resetButtonText: {
    fontSize: 16 * scaleW,
    fontWeight: '600',
    color: COLORS.inputPlaceHolder,
  },
  saveButton: {
    flex: 1,
    backgroundColor: COLORS.primaryColor,
    borderRadius: 12 * scaleW,
    paddingVertical: 16 * scaleH,
    alignItems: 'center',
    shadowColor: COLORS.primaryColor,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },
  saveButtonText: {
    fontSize: 16 * scaleW,
    fontWeight: '600',
    color: COLORS.darkerColor,
  },
});

export default BotSettingsScreen;
