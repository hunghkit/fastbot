import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {useSelector} from 'react-redux';

import {COLORS} from '../../constants/theme';

import {scaleH, scaleW} from '../../utils/dimensions';
import {ChipInput} from '../../components/SettingsComponents/ChipInput';
import {StepperInput} from '../../components/SettingsComponents/StepperInput';
import {PairsList} from '../../components/SettingsComponents/PairsList';
import {TakeProfitCard} from '../../components/SettingsComponents/TakeProfitCard';
import {
  SliderControl,
  NumericInput,
  RadioButton,
  ExchangeDropdown,
} from '../../components/SettingsComponents';
import {RootStackScreenProps} from '../../../@types/navigation';
import {SettingItem} from './components/SettingItem';
import LayoutContainer from '../../components/Layout/LayoutContainer';
import {Icon} from '../../components/Icon';
import {
  useExchangeSettings,
  useRiskManagement,
  useOrderSettings,
  useStrategySettings,
  useTradingPairs,
  useAlertsSettings,
  useBotSettingsUI,
} from '../../store/botSettings/hooks';
import {selectActiveExchanges} from '../../store/exchange/selectors';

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
  // Redux hooks
  const exchangeSettings = useExchangeSettings() || {};
  const riskManagement = useRiskManagement() || {};
  const orderSettings = useOrderSettings() || {};
  const strategySettings = useStrategySettings() || {};
  const tradingPairs = useTradingPairs() || {};
  const ui = useBotSettingsUI() || {};
  const activeExchanges = useSelector(selectActiveExchanges) || [];

  const {activeTab, expandedSections, setActiveTab, toggleSection} = ui || {};

  const tabs = [
    {id: 'risk', icon: 'shield', label: 'Risk'},
    {id: 'order', icon: 'dollar-sign', label: 'Order'},
    {id: 'strategy', icon: 'trending-up', label: 'Strategy'},
    {id: 'pairs', icon: 'coins', label: 'Pairs'},
  ];

  const renderExchangeSettings = () => (
    <View style={styles.sectionContainer}>
      <SettingItem label="Exchange" input>
        <ExchangeDropdown
          value={exchangeSettings?.exchange || 'binance'}
          options={(activeExchanges || []).map(exchange => ({
            id: exchange?.id || '',
            name: exchange?.exchangeName || '',
            isActive: exchange?.isActive || false,
          }))}
          onValueChange={exchangeSettings?.setExchange || (() => {})}
          placeholder="Chọn sàn giao dịch"
        />
      </SettingItem>
    </View>
  );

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
          <Icon
            name={tab.icon as any}
            size={20}
            color={activeTab === tab.id ? COLORS.text : COLORS.textDescription}
          />
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderRiskManagement = () => (
    <View style={styles.sectionContainer}>
      <SettingItem
        label="Risk per Trade"
        description={`${riskManagement?.riskPerTrade || 2}% of balance`}
        input>
        <SliderControl
          value={riskManagement?.riskPerTrade || 2}
          onValueChange={riskManagement?.setRiskPerTrade || (() => {})}
          minimumValue={1}
          maximumValue={10}
          step={0.5}
          suffix="%"
        />
      </SettingItem>

      <SettingItem
        label="Max Drawdown"
        description={`${riskManagement?.maxDrawdown || 15}% maximum loss`}
        input>
        <SliderControl
          value={riskManagement?.maxDrawdown || 15}
          onValueChange={riskManagement?.setMaxDrawdown || (() => {})}
          minimumValue={5}
          maximumValue={50}
          step={1}
          suffix="%"
        />
      </SettingItem>
      <SettingItem label="Trailing Stop" row>
        <Switch
          value={riskManagement?.trailingStop || false}
          onValueChange={handleTrailingStopChange}
          trackColor={{
            false: COLORS.text,
            true: COLORS.buttonColor,
          }}
          thumbColor={COLORS.text}
          style={styles.switchButton}
        />
      </SettingItem>

      {(riskManagement?.trailingStop || false) && (
        <SettingItem
          label="Step Percent"
          description="Auto-adjust stop loss"
          input>
          <SliderControl
            value={riskManagement?.trailingStepPercent || 0.5}
            onValueChange={riskManagement?.setTrailingStepPercent || (() => {})}
            minimumValue={0.5}
            maximumValue={5}
            step={0.5}
            suffix="%"
          />
        </SettingItem>
      )}

      <SettingItem label="Break-even" row>
        <Switch
          value={riskManagement.breakEven}
          onValueChange={handleBreakEvenChange}
          trackColor={{
            false: COLORS.inputPlaceHolder,
            true: COLORS.buttonColor,
          }}
          thumbColor={COLORS.text}
          style={styles.switchButton}
        />
      </SettingItem>

      {riskManagement.breakEven && (
        <SettingItem label="Trigger R:R" description="Move SL to entry" input>
          <SliderControl
            value={riskManagement.breakEvenTriggerRR}
            onValueChange={riskManagement.setBreakEvenTriggerRR}
            minimumValue={0.5}
            maximumValue={5}
            step={0.5}
            suffix="R"
          />
        </SettingItem>
      )}
    </View>
  );

  const renderOrderSettings = () => (
    <View style={styles.sectionContainer}>
      <SettingItem label="Volume Mode" input>
        <RadioButton
          options={[
            {
              value: 'Fixed',
              label: 'Fixed Volume',
              description: 'Use fixed amount per trade',
            },
            {
              value: '% Balance',
              label: '% Balance',
              description: 'Use percentage of total balance',
            },
          ]}
          value={orderSettings.volumeMode}
          onValueChange={orderSettings.setVolumeMode}
          orientation="vertical"
        />
      </SettingItem>

      {orderSettings.volumeMode === 'Fixed' ? (
        <SettingItem label="Fixed Volume" input>
          <NumericInput
            value={orderSettings.fixedVolume}
            onValueChange={orderSettings.setFixedVolume}
            placeholder="100"
            suffix="USDT"
          />
        </SettingItem>
      ) : (
        <SettingItem label="Percent Allocation" input>
          <SliderControl
            value={orderSettings.percentAllocation}
            onValueChange={orderSettings.setPercentAllocation}
            minimumValue={1}
            maximumValue={20}
            step={1}
            suffix="%"
          />
        </SettingItem>
      )}
      <SettingItem label="Leverage" input>
        <SliderControl
          value={orderSettings.leverage}
          onValueChange={orderSettings.setLeverage}
          minimumValue={5}
          maximumValue={100}
          step={1}
          suffix="X"
        />
      </SettingItem>
      <SettingItem label="Take Profit Count" input>
        <SliderControl
          value={orderSettings.takeProfitCount}
          onValueChange={orderSettings.setTakeProfitCount}
          minimumValue={2}
          maximumValue={20}
          step={1}
          suffix=" Levels"
        />
      </SettingItem>
      <SettingItem label="Take Profit Percent" input>
        <SliderControl
          value={orderSettings.takeProfitPercentage || 3}
          onValueChange={orderSettings.setTakeProfitPercentage}
          minimumValue={0.5}
          maximumValue={20}
          step={0.5}
          suffix=" %"
        />
      </SettingItem>
    </View>
  );

  const renderStrategy = () => (
    <View style={styles.sectionContainer}>
      {/* Strategy Type Selection */}
      <SettingItem label="Chiến lược Trading" input>
        <RadioButton
          options={[
            {
              value: 'Trend',
              label: 'Trend Following',
              description: 'Theo dõi xu hướng thị trường',
            },
            {
              value: 'DCA',
              label: 'DCA (Dollar Cost Averaging)',
              description: 'Mua định kỳ với giá trung bình',
            },
            {
              value: 'Grid',
              label: 'Grid Trading',
              description: 'Trading theo lưới giá',
            },
            {
              value: 'Scalping',
              label: 'Scalping',
              description: 'Giao dịch nhanh với lợi nhuận nhỏ',
            },
            {
              value: 'Swing',
              label: 'Swing Trading',
              description: 'Giao dịch theo sóng giá',
            },
          ]}
          value={strategySettings.strategyType}
          onValueChange={strategySettings.setStrategyType}
          orientation="vertical"
        />
      </SettingItem>

      {/* Main Timeframe */}
      <SettingItem label="Timeframe chính" input>
        <RadioButton
          options={[
            {
              value: '15m',
              label: '15m',
              description: '15 phút',
            },
            {
              value: '1h',
              label: '1h',
              description: '1 giờ',
            },
            {
              value: '4h',
              label: '4h',
              description: '4 giờ',
            },
            {
              value: '1d',
              label: '1d',
              description: '1 ngày',
            },
          ]}
          value={strategySettings.mainTimeframe}
          onValueChange={strategySettings.setMainTimeframe}
          orientation="horizontal"
          showLabel={true}
        />
      </SettingItem>

      {/* Technical Indicators */}
      <SettingItem label="EMA Settings">
        <ChipInput
          chips={strategySettings.emaSettings?.map(String)}
          onChipsChange={chips =>
            strategySettings.setEmaSettings(chips.map(Number))
          }
          placeholder="Nhập chu kỳ EMA..."
          addButtonText="Thêm"
        />
      </SettingItem>

      <SettingItem label="RSI Period" input>
        <NumericInput
          value={strategySettings.rsiPeriod}
          onValueChange={strategySettings.setRsiPeriod}
          placeholder="14"
        />
      </SettingItem>

      <SettingItem label="RSI Overbought" input>
        <SliderControl
          value={strategySettings.rsiOverbought}
          onValueChange={strategySettings.setRsiOverbought}
          minimumValue={10}
          maximumValue={99}
          step={1}
        />
      </SettingItem>

      <SettingItem label="RSI Oversold" input>
        <SliderControl
          value={strategySettings.rsiOversold}
          onValueChange={strategySettings.setRsiOversold}
          minimumValue={1}
          maximumValue={90}
          step={1}
        />
      </SettingItem>

      <SettingItem label="ADX Period" input>
        <NumericInput
          value={strategySettings.adxPeriod}
          onValueChange={strategySettings.setAdxPeriod}
          placeholder="14"
        />
      </SettingItem>

      <SettingItem label="ADX Threshold" input>
        <NumericInput
          value={strategySettings.adxThreshold}
          onValueChange={strategySettings.setAdxThreshold}
          placeholder="25"
        />
      </SettingItem>

      {/* Supply & Demand Settings */}
      <SettingItem label="Supply Levels">
        <ChipInput
          chips={strategySettings.supplyLevels?.map(String)}
          onChipsChange={chips =>
            strategySettings.setSupplyLevels(chips.map(Number))
          }
          placeholder="Nhập mức Supply..."
          addButtonText="Thêm"
        />
      </SettingItem>

      <SettingItem label="Demand Levels">
        <ChipInput
          chips={strategySettings.demandLevels?.map(String)}
          onChipsChange={chips =>
            strategySettings.setDemandLevels(chips.map(Number))
          }
          placeholder="Nhập mức Demand..."
          addButtonText="Thêm"
        />
      </SettingItem>

      <SettingItem label="Supply Strength" input>
        <SliderControl
          value={strategySettings.supplyStrength}
          onValueChange={strategySettings.setSupplyStrength}
          minimumValue={0}
          maximumValue={100}
          step={1}
          suffix="%"
        />
      </SettingItem>

      <SettingItem label="Demand Strength" input>
        <SliderControl
          value={strategySettings.demandStrength}
          onValueChange={strategySettings.setDemandStrength}
          minimumValue={0}
          maximumValue={100}
          step={1}
          suffix="%"
        />
      </SettingItem>

      {/* DCA Strategy Settings */}
      {strategySettings.strategyType === 'DCA' && (
        <>
          <SettingItem label="DCA Levels" input>
            <SliderControl
              value={strategySettings.dcaLevels}
              onValueChange={strategySettings.setDcaLevels}
              minimumValue={2}
              maximumValue={20}
              step={1}
              suffix=" Levels"
            />
          </SettingItem>

          <SettingItem label="DCA Step Percent" input>
            <SliderControl
              value={strategySettings.dcaStepPercent}
              onValueChange={strategySettings.setDcaStepPercent}
              minimumValue={0.5}
              maximumValue={10}
              step={0.1}
              suffix="%"
            />
          </SettingItem>

          <SettingItem label="DCA Max Levels" input>
            <SliderControl
              value={strategySettings.dcaMaxLevels}
              onValueChange={strategySettings.setDcaMaxLevels}
              minimumValue={5}
              maximumValue={50}
              step={1}
              suffix=" Levels"
            />
          </SettingItem>
        </>
      )}

      {/* Grid Strategy Settings */}
      {strategySettings.strategyType === 'Grid' && (
        <>
          <SettingItem label="Grid Spacing" input>
            <SliderControl
              value={strategySettings.gridSpacing}
              onValueChange={strategySettings.setGridSpacing}
              minimumValue={0.1}
              maximumValue={5}
              step={0.1}
              suffix="%"
            />
          </SettingItem>

          <SettingItem label="Grid Levels" input>
            <SliderControl
              value={strategySettings.gridLevels}
              onValueChange={strategySettings.setGridLevels}
              minimumValue={5}
              maximumValue={50}
              step={1}
              suffix=" Levels"
            />
          </SettingItem>

          <SettingItem label="Grid Rebalance Percent" input>
            <SliderControl
              value={strategySettings.gridRebalancePercent}
              onValueChange={strategySettings.setGridRebalancePercent}
              minimumValue={1}
              maximumValue={20}
              step={0.5}
              suffix="%"
            />
          </SettingItem>
        </>
      )}

      {/* Advanced Settings */}
      <SettingItem label="Volume Breakout" row>
        <Switch
          value={strategySettings.volumeBreakout}
          onValueChange={handleVolumeBreakoutChange}
          trackColor={{
            false: COLORS.inputPlaceHolder,
            true: COLORS.buttonColor,
          }}
          thumbColor={COLORS.text}
          style={styles.switchButton}
        />
      </SettingItem>

      <SettingItem label="Avoid Sideway" row>
        <Switch
          value={strategySettings.avoidSideway}
          onValueChange={handleAvoidSidewayChange}
          trackColor={{
            false: COLORS.deactivated,
            true: COLORS.activated,
          }}
          thumbColor={COLORS.text}
          style={styles.switchButton}
        />
      </SettingItem>

      <SettingItem label="Multi-timeframe Confirmation" row>
        <Switch
          value={strategySettings.multiTimeframe}
          onValueChange={handleMultiTimeframeChange}
          trackColor={{
            false: COLORS.inputPlaceHolder,
            true: COLORS.buttonColor,
          }}
          thumbColor={COLORS.text}
          style={styles.switchButton}
        />
      </SettingItem>
    </View>
  );

  const renderTradingPairs = () => (
    <View style={styles.sectionContainer}>
      <SettingItem label="Max Concurrent Positions" input>
        <SliderControl
          value={tradingPairs.maxConcurrentPositions}
          onValueChange={tradingPairs.setMaxConcurrentPositions}
          minimumValue={1}
          maximumValue={20}
          step={1}
          suffix=" Positions"
        />
      </SettingItem>

      <PairsList
        title="Whitelist Pairs"
        type="whitelist"
        pairs={tradingPairs.whitelist}
        onPairsChange={tradingPairs.setWhitelist}
        placeholder="Enter pair (e.g., BTCUSDT)"
      />

      <PairsList
        title="Blacklist Pairs"
        type="blacklist"
        pairs={tradingPairs.blacklist}
        onPairsChange={tradingPairs.setBlacklist}
        placeholder="Enter pair to exclude"
      />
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
      default:
        return renderExchangeSettings();
    }
  };

  const handleTrailingStopChange = useCallback(
    (value: boolean) => {
      riskManagement.setTrailingStop(value);
    },
    [riskManagement.setTrailingStop],
  );

  const handleBreakEvenChange = useCallback(
    (value: boolean) => {
      riskManagement.setBreakEven(value);
    },
    [riskManagement.setBreakEven],
  );

  const handleVolumeBreakoutChange = useCallback(
    (value: boolean) => {
      strategySettings.setVolumeBreakout(value);
    },
    [strategySettings.setVolumeBreakout],
  );

  const handleAvoidSidewayChange = useCallback(
    (value: boolean) => {
      strategySettings.setAvoidSideway(value);
    },
    [strategySettings.setAvoidSideway],
  );

  const handleMultiTimeframeChange = useCallback(
    (value: boolean) => {
      strategySettings.setMultiTimeframe(value);
    },
    [strategySettings.setMultiTimeframe],
  );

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
            // Reset all values to defaults using Redux actions
            riskManagement.setRiskRewardRatio(2.0);
            riskManagement.setRiskPerTrade(2);
            riskManagement.setMaxDrawdown(15);
            // ... reset other values
          },
        },
      ],
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{flex: 1}}>
      <LayoutContainer noBottomSafeArea>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}>
            <Icon name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <View style={styles.headerTitleContainer}>
              <Icon name="settings" size={20} color={COLORS.text} />
              <Text style={styles.headerTitle}>Configuration</Text>
            </View>
            <Text style={styles.headerSubtitle}>Bot Settings</Text>
          </View>
          <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
            <Text style={styles.headerSaveText}>Save</Text>
          </TouchableOpacity>
        </View>

        {renderTabNavigation()}

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {renderActiveTabContent()}
        </ScrollView>
      </LayoutContainer>
    </KeyboardAvoidingView>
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
    flex: 1,
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4 * scaleH,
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
    marginLeft: 8 * scaleW,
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
    color: COLORS.text,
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
  dropdownContainer: {
    position: 'relative',
  },
  dropdownButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.inputPlaceHolder,
    borderRadius: 3 * scaleH,
    paddingHorizontal: 6 * scaleH,
    paddingVertical: 6 * scaleH,
    borderWidth: 0,
  },
  dropdownText: {
    fontSize: 12,
    fontFamily: 'System',
    color: 'white',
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
    borderRadius: 3 * scaleH,
    paddingHorizontal: 6 * scaleH,
    paddingVertical: 6 * scaleH,
    borderWidth: 0,
  },
  textInputStyle: {
    fontSize: 12,
    fontFamily: 'System',
    color: 'white',
    backgroundColor: 'transparent',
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
    backgroundColor: COLORS.buttonColor,
    borderRadius: 12 * scaleW,
    paddingVertical: 8 * scaleH,
    paddingHorizontal: 16 * scaleH,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16 * scaleW,
    fontWeight: '600',
    color: COLORS.darkerColor,
  },
});

export default BotSettingsScreen;
