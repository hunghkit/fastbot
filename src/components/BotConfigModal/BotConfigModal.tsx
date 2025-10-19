import React, {useState, useEffect, useMemo} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  StyleSheet,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Switch,
} from 'react-native';
import {useSelector} from 'react-redux';
import LayoutContainer from '../../components/Layout/LayoutContainer';
import Text from '../../components/Text/Text';
import {Icon} from '../../components/Icon';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import {
  useBotManagement,
  useMasterSettings,
  useBotById,
} from '../../store/botManagement/hooks';
import {BotSettings} from '../../store/botManagement';
import {useBotSettings} from '../../store/botSettings/hooks';
import SwitchControl from '../../components/SettingsComponents/SwitchControl';
import SliderControl from '../../components/SettingsComponents/SliderControl';
import {ChipInput} from '../../components/SettingsComponents/ChipInput';
import {RadioButton} from '../../components/SettingsComponents';
import {ExchangeDropdown} from '../../components/SettingsComponents';
import {selectActiveExchanges} from '../../store/exchange/selectors';

const {height: screenHeight} = Dimensions.get('window');

interface BotConfigModalProps {
  visible: boolean;
  onClose: () => void;
  botId?: string;
  isNewBot?: boolean;
}

const BotConfigModal: React.FC<BotConfigModalProps> = ({
  visible,
  onClose,
  botId,
  isNewBot = false,
}) => {
  const [activeTab, setActiveTab] = useState<
    'info' | 'strategy' | 'orders' | 'pairs'
  >('info');
  const [hasChanges, setHasChanges] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(1));
  const [isLoading, setIsLoading] = useState(false);
  const [botName, setBotName] = useState('');
  const [botExchange, setBotExchange] = useState('binance');
  const [botSymbol, setBotSymbol] = useState('BTCUSDT');

  // Redux hooks
  const {updateBot, updateBotSettings, createBotFromMaster} =
    useBotManagement();

  const {masterSettings, hasMasterSettings} = useMasterSettings();
  const {bot} = useBotById(botId || '');
  const activeExchanges = useSelector(selectActiveExchanges);

  // BotSettings Redux hook để load default data
  const {botSettings, updateSettings: updateBotSettingsRedux} =
    useBotSettings();

  // Function to convert BotSettings to BotSettings format
  const convertBotSettingsToBotSettings = (
    botSettingsData: any,
  ): BotSettings => {
    return {
      exchange: botSettingsData.exchange || 'binance',
      riskRewardRatio: botSettingsData.riskRewardRatio || 2.0,
      riskPerTrade: botSettingsData.riskPerTrade || 2,
      maxDrawdown: botSettingsData.maxDrawdown || 15,
      maxOrdersPerDay: botSettingsData.maxOrdersPerDay || 10,
      trailingStop: botSettingsData.trailingStop || false,
      trailingStepPercent: botSettingsData.trailingStepPercent || 0.5,
      breakEven: botSettingsData.breakEven || false,
      breakEvenTriggerRR: botSettingsData.breakEvenTriggerRR || 1.5,

      // Order Settings
      volumeMode: botSettingsData.volumeMode || '% Balance',
      fixedVolume: botSettingsData.fixedVolume || 100,
      percentAllocation: botSettingsData.percentAllocation || 2,
      leverage: botSettingsData.leverage || 1,
      orderType: botSettingsData.orderType || 'Market',
      takeProfitCount: botSettingsData.takeProfitCount || 3,
      takeProfitLevels: botSettingsData.takeProfitLevels || [
        {id: '1', percent: 33, ratio: 1.5},
        {id: '2', percent: 66, ratio: 2.0},
        {id: '3', percent: 100, ratio: 3.0},
      ],

      // Strategy Settings
      strategyType: botSettingsData.strategyType || 'Trend',
      mainTimeframe: botSettingsData.mainTimeframe || '1h',
      emaSettings: botSettingsData.emaSettings || [21, 50, 89, 200],
      rsiPeriod: botSettingsData.rsiPeriod || 14,
      rsiOverbought: botSettingsData.rsiOverbought || 70,
      rsiOversold: botSettingsData.rsiOversold || 30,
      adxPeriod: botSettingsData.adxPeriod || 14,
      adxThreshold: botSettingsData.adxThreshold || 25,
      volumeBreakout: botSettingsData.volumeBreakout || true,
      avoidSideway: botSettingsData.avoidSideway || true,
      multiTimeframe: botSettingsData.multiTimeframe || false,
      tradingMode: botSettingsData.tradingMode || 'Swing',

      // Supply & Demand Settings
      supplyLevels: botSettingsData.supplyLevels || [],
      demandLevels: botSettingsData.demandLevels || [],
      supplyStrength: botSettingsData.supplyStrength || 50,
      demandStrength: botSettingsData.demandStrength || 50,

      // Stop Loss Settings
      stopLossMode: botSettingsData.stopLossMode || 'risk',
      stopLossPrice: botSettingsData.stopLossPrice || 0,
      stopLossCandles: botSettingsData.stopLossCandles || 20,
      stopLossSupplyDemandEnabled:
        botSettingsData.stopLossSupplyDemandEnabled || false,

      // DCA Strategy Settings
      dcaLevels: botSettingsData.dcaLevels || 5,
      dcaStepPercent: botSettingsData.dcaStepPercent || 2.0,
      dcaMaxLevels: botSettingsData.dcaMaxLevels || 10,
      dcaEnabled: botSettingsData.dcaEnabled || false,
      dcaMode: botSettingsData.dcaMode || 'percentage',
      dcaPrice: botSettingsData.dcaPrice || 0,
      dcaPercentage: botSettingsData.dcaPercentage || 5,

      // Grid Strategy Settings
      gridSpacing: botSettingsData.gridSpacing || 1.0,
      gridLevels: botSettingsData.gridLevels || 10,
      gridRebalancePercent: botSettingsData.gridRebalancePercent || 5.0,
      gridRangePercent: botSettingsData.gridRangePercent || 3.0,
      gridSLDistancePercent: botSettingsData.gridSLDistancePercent || 2.0,
      gridPriceRangeMode: botSettingsData.gridPriceRangeMode || 'percentage',
      gridMinPrice: botSettingsData.gridMinPrice || 0,
      gridMaxPrice: botSettingsData.gridMaxPrice || 0,
      gridMinPricePercent: botSettingsData.gridMinPricePercent || 5.0,
      gridMaxPricePercent: botSettingsData.gridMaxPricePercent || 5.0,

      // Trading Pairs
      whitelist: botSettingsData.whitelist || ['BTCUSDT', 'ETHUSDT', 'ADAUSDT'],
      blacklist: botSettingsData.blacklist || ['DOGEUSDT'],
      maxConcurrentPositions: botSettingsData.maxConcurrentPositions || 5,

      // Alerts & Monitoring
      telegramAlerts: botSettingsData.telegramAlerts || false,
      botToken: botSettingsData.botToken || '',
      chatId: botSettingsData.chatId || '',
      discordAlerts: botSettingsData.discordAlerts || false,
      discordWebhook: botSettingsData.discordWebhook || '',
      saveTrades: botSettingsData.saveTrades || true,
      saveBacktest: botSettingsData.saveBacktest || true,
    };
  };

  // Initialize bot data
  useEffect(() => {
    if (isNewBot) {
      setBotName('New Bot');
      setBotExchange(activeExchanges[0]?.id || '');
      setBotSymbol('BTCUSDT');
    } else if (bot) {
      setBotName(bot.name);
      setBotExchange(bot.exchange);
      setBotSymbol(bot.symbol);
    }
  }, [isNewBot, bot, activeExchanges]);

  // Get current settings (master or bot specific or default from BotSettings)
  const currentSettings = useMemo(() => {
    if (bot && !isNewBot) {
      return bot.settings;
    }
    if (masterSettings) {
      return masterSettings.settings;
    }
    // Fallback to BotSettings default data
    if (botSettings) {
      return convertBotSettingsToBotSettings(botSettings);
    }
    return null;
  }, [bot, isNewBot, masterSettings, botSettings]);

  // Local settings state for editing
  const [localSettings, setLocalSettings] = useState<Partial<BotSettings>>({});

  useEffect(() => {
    if (currentSettings) {
      setLocalSettings(currentSettings);
      setHasChanges(false);
    }
  }, [currentSettings]);

  const updateLocalSetting = (key: keyof BotSettings, value: any) => {
    setLocalSettings(prev => ({
      ...prev,
      [key]: value,
    }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!botName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên bot');
      return;
    }

    setIsLoading(true);

    try {
      if (isNewBot) {
        // Create new bot from master settings or BotSettings
        await createBotFromMaster(
          botName.trim(),
          botExchange,
          botSymbol,
          localSettings,
        );
        Alert.alert('Thành công', 'Bot đã được tạo thành công');
      } else if (bot) {
        // Update existing bot
        await updateBot(bot.id, {
          name: botName.trim(),
          exchange: botExchange,
          symbol: botSymbol,
        });
        await updateBotSettings(bot.id, localSettings);
        Alert.alert('Thành công', 'Bot đã được cập nhật');
      }

      setHasChanges(false);
      onClose();
    } catch (error) {
      console.error('Error saving bot:', error);
      Alert.alert('Lỗi', 'Có lỗi xảy ra khi lưu bot. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (hasChanges) {
      Alert.alert('Xác nhận', 'Bạn có chắc chắn muốn hủy các thay đổi?', [
        {text: 'Tiếp tục chỉnh sửa', style: 'cancel'},
        {
          text: 'Hủy thay đổi',
          onPress: () => {
            if (currentSettings) {
              setLocalSettings(currentSettings);
            }
            setHasChanges(false);
            onClose();
          },
        },
      ]);
    } else {
      onClose();
    }
  };

  const tabs = [
    {id: 'info', label: 'Thông tin', icon: 'info'},
    {id: 'strategy', label: 'Chiến lược', icon: 'target'},
    {id: 'orders', label: 'Lệnh', icon: 'layers'},
    {id: 'pairs', label: 'Pair', icon: 'grid'},
  ];

  const renderTabButton = (tab: (typeof tabs)[0]) => (
    <TouchableOpacity
      key={tab.id}
      onPress={() => setActiveTab(tab.id as any)}
      style={[
        styles.tabButton,
        activeTab === tab.id && styles.activeTabButton,
      ]}>
      <Icon
        name={tab.icon as any}
        size={16}
        color={activeTab === tab.id ? 'white' : COLORS.textDescription}
      />
      <Text
        font="medium"
        size={14}
        color={activeTab === tab.id ? 'white' : COLORS.textDescription}
        marginLeft={8 * scaleW}>
        {tab.label}
      </Text>
      {activeTab === tab.id && <View style={styles.tabIndicator} />}
    </TouchableOpacity>
  );

  const renderTabBar = () => (
    <View style={styles.tabBar}>
      <View style={[styles.tabScrollContent]}>
        <View style={styles.toggleRow}>
          {tabs.map(tab => (
            <TouchableOpacity
              key={tab.id}
              style={[
                styles.toggleButton,
                activeTab === tab.id && styles.toggleButtonActive,
              ]}
              onPress={() => setActiveTab(tab.id as any)}>
              <Text
                font="medium"
                size={14}
                color={
                  activeTab === tab.id ? COLORS.text : COLORS.textDescription
                }>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderBotInfo = () => (
    <ScrollView
      style={styles.tabScrollView}
      showsVerticalScrollIndicator={false}>
      <View style={styles.tabContent}>
        <View style={styles.section}>
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginBottom={8 * scaleH}>
            Tên Bot
          </Text>
          <Text
            size={12}
            color={COLORS.textDescription}
            marginBottom={12 * scaleH}>
            Tên hiển thị cho bot trading
          </Text>
          <TextInput
            style={styles.textInput}
            value={botName}
            onChangeText={setBotName}
            placeholder="Nhập tên bot..."
            placeholderTextColor={COLORS.textDescription}
          />
        </View>

        <View style={styles.section}>
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginBottom={8 * scaleH}>
            Exchange
          </Text>
          <Text
            size={12}
            color={COLORS.textDescription}
            marginBottom={12 * scaleH}>
            Sàn giao dịch để bot hoạt động
          </Text>
          <ExchangeDropdown
            value={botExchange}
            options={activeExchanges.map(exchange => ({
              id: exchange.id,
              name: exchange.exchangeName,
              isActive: exchange.isActive,
            }))}
            onValueChange={setBotExchange}
            placeholder="Chọn sàn giao dịch"
          />
        </View>

        <View style={styles.section}>
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginBottom={8 * scaleH}>
            Symbol
          </Text>
          <Text
            size={12}
            color={COLORS.textDescription}
            marginBottom={12 * scaleH}>
            Cặp tiền tệ để bot giao dịch
          </Text>
          <TextInput
            style={styles.textInput}
            value={botSymbol}
            onChangeText={setBotSymbol}
            placeholder="BTCUSDT"
            placeholderTextColor={COLORS.textDescription}
          />
        </View>

        {/* Bot Status */}
        <View style={styles.section}>
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginBottom={8 * scaleH}>
            Trạng thái Bot
          </Text>
          <View style={styles.statusContainer}>
            <Text
              size={12}
              color={COLORS.textDescription}
              marginBottom={4 * scaleH}>
              {isNewBot ? 'Bot mới' : 'Bot hiện có'}
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {isNewBot
                ? 'Bot sẽ được tạo từ Master Settings'
                : `Bot ID: ${botId}`}
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  // Risk management tab removed as it depends on strategy

  const renderStrategySettings = () => (
    <ScrollView
      style={styles.tabScrollView}
      showsVerticalScrollIndicator={false}>
      <View style={styles.tabContent}>
        {/* Strategy Type Selection */}
        <View style={styles.section}>
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginBottom={8 * scaleH}>
            Chiến lược Trading
          </Text>
          <Text
            size={12}
            color={COLORS.textDescription}
            marginBottom={12 * scaleH}>
            Chọn chiến lược trading phù hợp
          </Text>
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
            value={localSettings.strategyType || 'Trend'}
            onValueChange={(value: string) =>
              updateLocalSetting('strategyType', value)
            }
            orientation="vertical"
          />
        </View>

        {/* Strategy Information */}
        <View style={styles.section}>
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginBottom={8 * scaleH}>
            Thông tin chiến lược
          </Text>
          <View style={styles.strategyInfoContainer}>
            <Text
              font="medium"
              size={14}
              color={COLORS.buttonColor}
              marginBottom={4 * scaleH}>
              {localSettings.strategyType === 'Trend' &&
                '📈 Trend Following Strategy'}
              {localSettings.strategyType === 'DCA' && '💰 DCA Strategy'}
              {localSettings.strategyType === 'Grid' &&
                '🔲 Grid Trading Strategy'}
              {localSettings.strategyType === 'Scalping' &&
                '⚡ Scalping Strategy'}
              {localSettings.strategyType === 'Swing' &&
                '🌊 Swing Trading Strategy'}
            </Text>
            <Text
              size={12}
              color={COLORS.textDescription}
              marginBottom={8 * scaleH}>
              {localSettings.strategyType === 'Trend' &&
                'Chỉ báo: EMA, RSI, ADX | Timeframe: 1h-1d'}
              {localSettings.strategyType === 'DCA' &&
                'Chỉ báo: EMA, RSI | Timeframe: 1h-1d'}
              {localSettings.strategyType === 'Grid' &&
                'Chỉ báo: EMA, RSI | Timeframe: 15m-4h'}
              {localSettings.strategyType === 'Scalping' &&
                'Chỉ báo: EMA, RSI | Timeframe: 15m-30m'}
              {localSettings.strategyType === 'Swing' &&
                'Chỉ báo: EMA, RSI, ADX | Timeframe: 4h-1d'}
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {localSettings.strategyType === 'Trend' &&
                'Phù hợp với thị trường có xu hướng rõ ràng'}
              {localSettings.strategyType === 'DCA' &&
                'Phù hợp với thị trường biến động, đầu tư dài hạn'}
              {localSettings.strategyType === 'Grid' &&
                'Phù hợp với thị trường sideway, biến động trong range'}
              {localSettings.strategyType === 'Scalping' &&
                'Phù hợp với thị trường có volume cao, biến động nhanh'}
              {localSettings.strategyType === 'Swing' &&
                'Phù hợp với thị trường có sóng giá rõ ràng'}
            </Text>
          </View>
        </View>

        {/* Main Timeframe */}
        <View style={styles.section}>
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginBottom={8 * scaleH}>
            Timeframe chính
          </Text>
          <Text
            size={12}
            color={COLORS.textDescription}
            marginBottom={12 * scaleH}>
            Khung thời gian chính để phân tích
          </Text>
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
            value={localSettings.mainTimeframe || '1h'}
            onValueChange={(value: string) =>
              updateLocalSetting('mainTimeframe', value)
            }
            orientation="horizontal"
            showLabel={true}
          />
        </View>

        {/* EMA Settings - Hiển thị cho tất cả chiến lược */}
        <View style={styles.section}>
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginBottom={8 * scaleH}>
            EMA Settings
          </Text>
          <Text
            size={12}
            color={COLORS.textDescription}
            marginBottom={12 * scaleH}>
            Chu kỳ EMA để phân tích xu hướng
          </Text>
          <ChipInput
            chips={
              localSettings.emaSettings?.map(String) || [
                '21',
                '50',
                '89',
                '200',
              ]
            }
            onChipsChange={(chips: string[]) =>
              updateLocalSetting('emaSettings', chips.map(Number))
            }
            placeholder="Nhập chu kỳ EMA..."
            addButtonText="Thêm"
          />
        </View>

        {/* RSI Settings - Hiển thị cho tất cả chiến lược */}
        <View style={styles.section}>
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginBottom={8 * scaleH}>
            RSI Period
          </Text>
          <Text
            size={12}
            color={COLORS.textDescription}
            marginBottom={12 * scaleH}>
            Chu kỳ tính toán RSI
          </Text>
          <SliderControl
            value={localSettings.rsiPeriod || 14}
            onValueChange={value => updateLocalSetting('rsiPeriod', value)}
            minimumValue={5}
            maximumValue={50}
            step={1}
          />
        </View>

        <View style={styles.section}>
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginBottom={8 * scaleH}>
            RSI Overbought
          </Text>
          <Text
            size={12}
            color={COLORS.textDescription}
            marginBottom={12 * scaleH}>
            Ngưỡng RSI quá mua
          </Text>
          <SliderControl
            value={localSettings.rsiOverbought || 70}
            onValueChange={value => updateLocalSetting('rsiOverbought', value)}
            minimumValue={60}
            maximumValue={90}
            step={1}
          />
        </View>

        <View style={styles.section}>
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginBottom={8 * scaleH}>
            RSI Oversold
          </Text>
          <Text
            size={12}
            color={COLORS.textDescription}
            marginBottom={12 * scaleH}>
            Ngưỡng RSI quá bán
          </Text>
          <SliderControl
            value={localSettings.rsiOversold || 30}
            onValueChange={value => updateLocalSetting('rsiOversold', value)}
            minimumValue={10}
            maximumValue={40}
            step={1}
          />
        </View>

        {/* ADX Settings - Chỉ hiển thị cho Trend và Swing */}
        {(localSettings.strategyType === 'Trend' ||
          localSettings.strategyType === 'Swing') && (
          <>
            <View style={styles.section}>
              <Text
                font="bold"
                size={16}
                color={COLORS.text}
                marginBottom={8 * scaleH}>
                ADX Period
              </Text>
              <Text
                size={12}
                color={COLORS.textDescription}
                marginBottom={12 * scaleH}>
                Chu kỳ tính toán ADX (chỉ cho Trend & Swing)
              </Text>
              <SliderControl
                value={localSettings.adxPeriod || 14}
                onValueChange={value => updateLocalSetting('adxPeriod', value)}
                minimumValue={5}
                maximumValue={50}
                step={1}
              />
            </View>

            <View style={styles.section}>
              <Text
                font="bold"
                size={16}
                color={COLORS.text}
                marginBottom={8 * scaleH}>
                ADX Threshold
              </Text>
              <Text
                size={12}
                color={COLORS.textDescription}
                marginBottom={12 * scaleH}>
                Ngưỡng ADX để xác định xu hướng (chỉ cho Trend & Swing)
              </Text>
              <SliderControl
                value={localSettings.adxThreshold || 25}
                onValueChange={value =>
                  updateLocalSetting('adxThreshold', value)
                }
                minimumValue={15}
                maximumValue={50}
                step={1}
              />
            </View>
          </>
        )}

        {/* Supply & Demand Settings - Chỉ hiển thị cho Trend và Swing */}
        {(localSettings.strategyType === 'Trend' ||
          localSettings.strategyType === 'Swing') && (
          <>
            <View style={styles.section}>
              <Text
                font="bold"
                size={16}
                color={COLORS.text}
                marginBottom={8 * scaleH}>
                Supply Levels
              </Text>
              <Text
                size={12}
                color={COLORS.textDescription}
                marginBottom={12 * scaleH}>
                Các mức cung cấp quan trọng (chỉ cho Trend & Swing)
              </Text>
              <ChipInput
                chips={localSettings.supplyLevels?.map(String) || []}
                onChipsChange={(chips: string[]) =>
                  updateLocalSetting('supplyLevels', chips.map(Number))
                }
                placeholder="Nhập mức Supply..."
                addButtonText="Thêm"
              />
            </View>

            <View style={styles.section}>
              <Text
                font="bold"
                size={16}
                color={COLORS.text}
                marginBottom={8 * scaleH}>
                Demand Levels
              </Text>
              <Text
                size={12}
                color={COLORS.textDescription}
                marginBottom={12 * scaleH}>
                Các mức cầu quan trọng (chỉ cho Trend & Swing)
              </Text>
              <ChipInput
                chips={localSettings.demandLevels?.map(String) || []}
                onChipsChange={(chips: string[]) =>
                  updateLocalSetting('demandLevels', chips.map(Number))
                }
                placeholder="Nhập mức Demand..."
                addButtonText="Thêm"
              />
            </View>

            <View style={styles.section}>
              <Text
                font="bold"
                size={16}
                color={COLORS.text}
                marginBottom={8 * scaleH}>
                Supply Strength
              </Text>
              <Text
                size={12}
                color={COLORS.textDescription}
                marginBottom={12 * scaleH}>
                Độ mạnh của cung cấp (chỉ cho Trend & Swing)
              </Text>
              <SliderControl
                value={localSettings.supplyStrength || 50}
                onValueChange={value =>
                  updateLocalSetting('supplyStrength', value)
                }
                minimumValue={0}
                maximumValue={100}
                step={1}
                suffix="%"
              />
            </View>

            <View style={styles.section}>
              <Text
                font="bold"
                size={16}
                color={COLORS.text}
                marginBottom={8 * scaleH}>
                Demand Strength
              </Text>
              <Text
                size={12}
                color={COLORS.textDescription}
                marginBottom={12 * scaleH}>
                Độ mạnh của cầu (chỉ cho Trend & Swing)
              </Text>
              <SliderControl
                value={localSettings.demandStrength || 50}
                onValueChange={value =>
                  updateLocalSetting('demandStrength', value)
                }
                minimumValue={0}
                maximumValue={100}
                step={1}
                suffix="%"
              />
            </View>
          </>
        )}

        {/* DCA Settings for Trend Strategy */}
        {localSettings.strategyType === 'Trend' && (
          <>
            {/* DCA Enable Toggle */}
            <View style={styles.section}>
              <View style={styles.settingRow}>
                <View style={styles.settingInfo}>
                  <Text font="bold" size={16} color={COLORS.text}>
                    Bật DCA
                  </Text>
                  <Text size={12} color={COLORS.textDescription}>
                    Kích hoạt tính năng DCA cho chiến lược Trend
                  </Text>
                </View>
                <Switch
                  value={localSettings.dcaEnabled || false}
                  onValueChange={value =>
                    updateLocalSetting('dcaEnabled', value)
                  }
                  trackColor={{
                    false: COLORS.textDescription,
                    true: COLORS.primaryColor,
                  }}
                  thumbColor={
                    localSettings.dcaEnabled
                      ? COLORS.text
                      : COLORS.textDescription
                  }
                />
              </View>
            </View>

            {/* DCA Mode Selection */}
            {localSettings.dcaEnabled && (
              <>
                <View style={styles.section}>
                  <Text
                    font="bold"
                    size={16}
                    color={COLORS.text}
                    marginBottom={8 * scaleH}>
                    Chế độ DCA
                  </Text>
                  <Text
                    size={12}
                    color={COLORS.textDescription}
                    marginBottom={12 * scaleH}>
                    Chọn cách tính giá DCA
                  </Text>

                  <View style={styles.optionContainer}>
                    <TouchableOpacity
                      style={[
                        styles.optionButton,
                        localSettings.dcaMode === 'price' &&
                          styles.optionButtonActive,
                      ]}
                      onPress={() => updateLocalSetting('dcaMode', 'price')}>
                      <Text
                        size={14}
                        color={
                          localSettings.dcaMode === 'price'
                            ? COLORS.text
                            : COLORS.textDescription
                        }>
                        Giá cố định
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.optionButton,
                        localSettings.dcaMode === 'percentage' &&
                          styles.optionButtonActive,
                      ]}
                      onPress={() =>
                        updateLocalSetting('dcaMode', 'percentage')
                      }>
                      <Text
                        size={14}
                        color={
                          localSettings.dcaMode === 'percentage'
                            ? COLORS.text
                            : COLORS.textDescription
                        }>
                        % theo TP gần nhất
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* DCA Price Input */}
                {localSettings.dcaMode === 'price' && (
                  <View style={styles.section}>
                    <Text
                      font="bold"
                      size={16}
                      color={COLORS.text}
                      marginBottom={8 * scaleH}>
                      Giá DCA
                    </Text>
                    <Text
                      size={12}
                      color={COLORS.textDescription}
                      marginBottom={12 * scaleH}>
                      Giá cố định để thực hiện DCA
                    </Text>
                    <TextInput
                      placeholder="Nhập giá DCA..."
                      value={localSettings.dcaPrice?.toString() || ''}
                      onChangeText={value =>
                        updateLocalSetting('dcaPrice', parseFloat(value) || 0)
                      }
                      keyboardType="numeric"
                      style={styles.textInput}
                      placeholderTextColor={COLORS.textDescription}
                    />
                  </View>
                )}

                {/* DCA Percentage Input */}
                {localSettings.dcaMode === 'percentage' && (
                  <View style={styles.section}>
                    <Text
                      font="bold"
                      size={16}
                      color={COLORS.text}
                      marginBottom={8 * scaleH}>
                      Phần trăm DCA
                    </Text>
                    <Text
                      size={12}
                      color={COLORS.textDescription}
                      marginBottom={12 * scaleH}>
                      Phần trăm từ TP gần nhất để thực hiện DCA
                    </Text>
                    <SliderControl
                      value={localSettings.dcaPercentage || 5}
                      onValueChange={value =>
                        updateLocalSetting('dcaPercentage', value)
                      }
                      minimumValue={1}
                      maximumValue={20}
                      step={0.5}
                      suffix="%"
                    />
                  </View>
                )}
              </>
            )}

            {/* Stop Loss Customization */}
            <View style={styles.section}>
              <Text
                font="bold"
                size={16}
                color={COLORS.text}
                marginBottom={8 * scaleH}>
                Tùy chỉnh Stop Loss
              </Text>
              <Text
                size={12}
                color={COLORS.textDescription}
                marginBottom={12 * scaleH}>
                Chọn cách tính Stop Loss
              </Text>

              <View style={styles.optionContainer}>
                <TouchableOpacity
                  style={[
                    styles.optionButton,
                    localSettings.stopLossMode === 'risk' &&
                      styles.optionButtonActive,
                  ]}
                  onPress={() => updateLocalSetting('stopLossMode', 'risk')}>
                  <Text
                    size={14}
                    color={
                      localSettings.stopLossMode === 'risk'
                        ? COLORS.text
                        : COLORS.textDescription
                    }>
                    Theo Risk %
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.optionButton,
                    localSettings.stopLossMode === 'price' &&
                      styles.optionButtonActive,
                  ]}
                  onPress={() => updateLocalSetting('stopLossMode', 'price')}>
                  <Text
                    size={14}
                    color={
                      localSettings.stopLossMode === 'price'
                        ? COLORS.text
                        : COLORS.textDescription
                    }>
                    Giá cố định
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.optionButton,
                    localSettings.stopLossMode === 'supply_demand' &&
                      styles.optionButtonActive,
                  ]}
                  onPress={() =>
                    updateLocalSetting('stopLossMode', 'supply_demand')
                  }>
                  <Text
                    size={14}
                    color={
                      localSettings.stopLossMode === 'supply_demand'
                        ? COLORS.text
                        : COLORS.textDescription
                    }>
                    Supply/Demand
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Stop Loss Price Input */}
            {localSettings.stopLossMode === 'price' && (
              <View style={styles.section}>
                <Text
                  font="bold"
                  size={16}
                  color={COLORS.text}
                  marginBottom={8 * scaleH}>
                  Giá Stop Loss
                </Text>
                <Text
                  size={12}
                  color={COLORS.textDescription}
                  marginBottom={12 * scaleH}>
                  Giá cố định cho Stop Loss
                </Text>
                <TextInput
                  placeholder="Nhập giá Stop Loss..."
                  value={localSettings.stopLossPrice?.toString() || ''}
                  onChangeText={value =>
                    updateLocalSetting('stopLossPrice', parseFloat(value) || 0)
                  }
                  keyboardType="numeric"
                  style={styles.textInput}
                  placeholderTextColor={COLORS.textDescription}
                />
              </View>
            )}

            {/* Stop Loss Supply/Demand Settings */}
            {localSettings.stopLossMode === 'supply_demand' && (
              <>
                <View style={styles.section}>
                  <View style={styles.settingRow}>
                    <View style={styles.settingInfo}>
                      <Text font="bold" size={16} color={COLORS.text}>
                        Bật Supply/Demand SL
                      </Text>
                      <Text size={12} color={COLORS.textDescription}>
                        Sử dụng Supply/Demand levels làm Stop Loss
                      </Text>
                    </View>
                    <Switch
                      value={localSettings.stopLossSupplyDemandEnabled || false}
                      onValueChange={value =>
                        updateLocalSetting('stopLossSupplyDemandEnabled', value)
                      }
                      trackColor={{
                        false: COLORS.textDescription,
                        true: COLORS.primaryColor,
                      }}
                      thumbColor={
                        localSettings.stopLossSupplyDemandEnabled
                          ? COLORS.text
                          : COLORS.textDescription
                      }
                    />
                  </View>
                </View>

                {localSettings.stopLossSupplyDemandEnabled && (
                  <View style={styles.section}>
                    <Text
                      font="bold"
                      size={16}
                      color={COLORS.text}
                      marginBottom={8 * scaleH}>
                      Số nến phân tích
                    </Text>
                    <Text
                      size={12}
                      color={COLORS.textDescription}
                      marginBottom={12 * scaleH}>
                      Số nến để tính Supply/Demand levels
                    </Text>
                    <SliderControl
                      value={localSettings.stopLossCandles || 20}
                      onValueChange={value =>
                        updateLocalSetting('stopLossCandles', value)
                      }
                      minimumValue={10}
                      maximumValue={100}
                      step={5}
                      suffix=" nến"
                    />
                  </View>
                )}
              </>
            )}
          </>
        )}

        {/* DCA Strategy Settings */}
        {localSettings.strategyType === 'DCA' && (
          <>
            <View style={styles.section}>
              <Text
                font="bold"
                size={16}
                color={COLORS.text}
                marginBottom={8 * scaleH}>
                DCA Levels
              </Text>
              <Text
                size={12}
                color={COLORS.textDescription}
                marginBottom={12 * scaleH}>
                Số cấp độ DCA
              </Text>
              <SliderControl
                value={localSettings.dcaLevels || 5}
                onValueChange={value => updateLocalSetting('dcaLevels', value)}
                minimumValue={2}
                maximumValue={20}
                step={1}
                suffix=" Levels"
              />
            </View>

            <View style={styles.section}>
              <Text
                font="bold"
                size={16}
                color={COLORS.text}
                marginBottom={8 * scaleH}>
                DCA Step Percent
              </Text>
              <Text
                size={12}
                color={COLORS.textDescription}
                marginBottom={12 * scaleH}>
                Phần trăm bước DCA
              </Text>
              <SliderControl
                value={localSettings.dcaStepPercent || 2.0}
                onValueChange={value =>
                  updateLocalSetting('dcaStepPercent', value)
                }
                minimumValue={0.5}
                maximumValue={10}
                step={0.1}
                suffix="%"
              />
            </View>

            <View style={styles.section}>
              <Text
                font="bold"
                size={16}
                color={COLORS.text}
                marginBottom={8 * scaleH}>
                DCA Max Levels
              </Text>
              <Text
                size={12}
                color={COLORS.textDescription}
                marginBottom={12 * scaleH}>
                Số cấp độ tối đa
              </Text>
              <SliderControl
                value={localSettings.dcaMaxLevels || 10}
                onValueChange={value =>
                  updateLocalSetting('dcaMaxLevels', value)
                }
                minimumValue={5}
                maximumValue={50}
                step={1}
                suffix=" Levels"
              />
            </View>

            {/* DCA Enable Toggle */}
            <View style={styles.section}>
              <View style={styles.settingRow}>
                <View style={styles.settingInfo}>
                  <Text font="bold" size={16} color={COLORS.text}>
                    Bật DCA
                  </Text>
                  <Text size={12} color={COLORS.textDescription}>
                    Kích hoạt tính năng DCA cho bot
                  </Text>
                </View>
                <Switch
                  value={localSettings.dcaEnabled || false}
                  onValueChange={value =>
                    updateLocalSetting('dcaEnabled', value)
                  }
                  trackColor={{
                    false: COLORS.textDescription,
                    true: COLORS.primaryColor,
                  }}
                  thumbColor={
                    localSettings.dcaEnabled
                      ? COLORS.text
                      : COLORS.textDescription
                  }
                />
              </View>
            </View>

            {/* DCA Mode Selection */}
            {localSettings.dcaEnabled && (
              <>
                <View style={styles.section}>
                  <Text
                    font="bold"
                    size={16}
                    color={COLORS.text}
                    marginBottom={8 * scaleH}>
                    Chế độ DCA
                  </Text>
                  <Text
                    size={12}
                    color={COLORS.textDescription}
                    marginBottom={12 * scaleH}>
                    Chọn cách tính giá DCA
                  </Text>

                  <View style={styles.optionContainer}>
                    <TouchableOpacity
                      style={[
                        styles.optionButton,
                        localSettings.dcaMode === 'price' &&
                          styles.optionButtonActive,
                      ]}
                      onPress={() => updateLocalSetting('dcaMode', 'price')}>
                      <Text
                        size={14}
                        color={
                          localSettings.dcaMode === 'price'
                            ? COLORS.text
                            : COLORS.textDescription
                        }>
                        Giá cố định
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.optionButton,
                        localSettings.dcaMode === 'percentage' &&
                          styles.optionButtonActive,
                      ]}
                      onPress={() =>
                        updateLocalSetting('dcaMode', 'percentage')
                      }>
                      <Text
                        size={14}
                        color={
                          localSettings.dcaMode === 'percentage'
                            ? COLORS.text
                            : COLORS.textDescription
                        }>
                        % theo TP gần nhất
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* DCA Price Input */}
                {localSettings.dcaMode === 'price' && (
                  <View style={styles.section}>
                    <Text
                      font="bold"
                      size={16}
                      color={COLORS.text}
                      marginBottom={8 * scaleH}>
                      Giá DCA
                    </Text>
                    <Text
                      size={12}
                      color={COLORS.textDescription}
                      marginBottom={12 * scaleH}>
                      Giá cố định để thực hiện DCA
                    </Text>
                    <TextInput
                      placeholder="Nhập giá DCA..."
                      value={localSettings.dcaPrice?.toString() || ''}
                      onChangeText={value =>
                        updateLocalSetting('dcaPrice', parseFloat(value) || 0)
                      }
                      keyboardType="numeric"
                      style={styles.textInput}
                      placeholderTextColor={COLORS.textDescription}
                    />
                  </View>
                )}

                {/* DCA Percentage Input */}
                {localSettings.dcaMode === 'percentage' && (
                  <View style={styles.section}>
                    <Text
                      font="bold"
                      size={16}
                      color={COLORS.text}
                      marginBottom={8 * scaleH}>
                      Phần trăm DCA
                    </Text>
                    <Text
                      size={12}
                      color={COLORS.textDescription}
                      marginBottom={12 * scaleH}>
                      Phần trăm từ TP gần nhất để thực hiện DCA
                    </Text>
                    <SliderControl
                      value={localSettings.dcaPercentage || 5}
                      onValueChange={value =>
                        updateLocalSetting('dcaPercentage', value)
                      }
                      minimumValue={1}
                      maximumValue={20}
                      step={0.5}
                      suffix="%"
                    />
                  </View>
                )}
              </>
            )}
          </>
        )}

        {/* Grid Strategy Settings */}
        {localSettings.strategyType === 'Grid' && (
          <>
            <View style={styles.section}>
              <Text
                font="bold"
                size={16}
                color={COLORS.text}
                marginBottom={8 * scaleH}>
                Grid Spacing
              </Text>
              <Text
                size={12}
                color={COLORS.textDescription}
                marginBottom={12 * scaleH}>
                Khoảng cách lưới
              </Text>
              <SliderControl
                value={localSettings.gridSpacing || 1.0}
                onValueChange={value =>
                  updateLocalSetting('gridSpacing', value)
                }
                minimumValue={0.1}
                maximumValue={5}
                step={0.1}
                suffix="%"
              />
            </View>

            <View style={styles.section}>
              <Text
                font="bold"
                size={16}
                color={COLORS.text}
                marginBottom={8 * scaleH}>
                Grid Levels
              </Text>
              <Text
                size={12}
                color={COLORS.textDescription}
                marginBottom={12 * scaleH}>
                Số cấp độ lưới
              </Text>
              <SliderControl
                value={localSettings.gridLevels || 10}
                onValueChange={value => updateLocalSetting('gridLevels', value)}
                minimumValue={5}
                maximumValue={50}
                step={1}
                suffix=" Levels"
              />
            </View>

            <View style={styles.section}>
              <Text
                font="bold"
                size={16}
                color={COLORS.text}
                marginBottom={8 * scaleH}>
                Grid Range
              </Text>
              <Text
                size={12}
                color={COLORS.textDescription}
                marginBottom={12 * scaleH}>
                Khoảng giá grid xung quanh current price
              </Text>
              <SliderControl
                value={localSettings.gridRangePercent || 3.0}
                onValueChange={value =>
                  updateLocalSetting('gridRangePercent', value)
                }
                minimumValue={1.0}
                maximumValue={10.0}
                step={0.5}
                suffix="%"
              />
            </View>

            <View style={styles.section}>
              <Text
                font="bold"
                size={16}
                color={COLORS.text}
                marginBottom={8 * scaleH}>
                SL Distance
              </Text>
              <Text
                size={12}
                color={COLORS.textDescription}
                marginBottom={12 * scaleH}>
                Khoảng cách SL từ grid range
              </Text>
              <SliderControl
                value={localSettings.gridSLDistancePercent || 2.0}
                onValueChange={value =>
                  updateLocalSetting('gridSLDistancePercent', value)
                }
                minimumValue={0.5}
                maximumValue={5.0}
                step={0.1}
                suffix="%"
              />
            </View>

            <View style={styles.section}>
              <Text
                font="bold"
                size={16}
                color={COLORS.text}
                marginBottom={8 * scaleH}>
                Grid Rebalance Percent
              </Text>
              <Text
                size={12}
                color={COLORS.textDescription}
                marginBottom={12 * scaleH}>
                Phần trăm tái cân bằng
              </Text>
              <SliderControl
                value={localSettings.gridRebalancePercent || 5.0}
                onValueChange={value =>
                  updateLocalSetting('gridRebalancePercent', value)
                }
                minimumValue={1}
                maximumValue={20}
                step={0.5}
                suffix="%"
              />
            </View>

            {/* Grid Price Range Settings */}
            <View style={styles.section}>
              <Text
                font="bold"
                size={16}
                color={COLORS.text}
                marginBottom={8 * scaleH}>
                Grid Price Range
              </Text>
              <Text
                size={12}
                color={COLORS.textDescription}
                marginBottom={12 * scaleH}>
                Thiết lập khoảng giá min/max cho grid trading
              </Text>

              {/* Price Range Mode Toggle */}
              <View style={styles.toggleContainer}>
                <Text size={14} color={COLORS.text} marginBottom={8 * scaleH}>
                  Chế độ thiết lập:
                </Text>
                <View style={styles.toggleRow}>
                  <TouchableOpacity
                    style={[
                      styles.toggleButton,
                      localSettings.gridPriceRangeMode === 'percentage' &&
                        styles.toggleButtonActive,
                    ]}
                    onPress={() =>
                      updateLocalSetting('gridPriceRangeMode', 'percentage')
                    }>
                    <Text
                      size={12}
                      color={
                        localSettings.gridPriceRangeMode === 'percentage'
                          ? 'white'
                          : COLORS.textDescription
                      }>
                      Phần trăm
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.toggleButton,
                      localSettings.gridPriceRangeMode === 'fixed' &&
                        styles.toggleButtonActive,
                    ]}
                    onPress={() =>
                      updateLocalSetting('gridPriceRangeMode', 'fixed')
                    }>
                    <Text
                      size={12}
                      color={
                        localSettings.gridPriceRangeMode === 'fixed'
                          ? 'white'
                          : COLORS.textDescription
                      }>
                      Giá cố định
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Percentage Mode */}
              {localSettings.gridPriceRangeMode === 'percentage' && (
                <>
                  <View style={styles.subSection}>
                    <Text
                      font="bold"
                      size={14}
                      color={COLORS.text}
                      marginBottom={8 * scaleH}>
                      Giá tối thiểu (%)
                    </Text>
                    <Text
                      size={12}
                      color={COLORS.textDescription}
                      marginBottom={8 * scaleH}>
                      Phần trăm dưới giá hiện tại
                    </Text>
                    <SliderControl
                      value={localSettings.gridMinPricePercent || 5.0}
                      onValueChange={value =>
                        updateLocalSetting('gridMinPricePercent', value)
                      }
                      minimumValue={1.0}
                      maximumValue={20.0}
                      step={0.5}
                      suffix="%"
                    />
                  </View>

                  <View style={styles.subSection}>
                    <Text
                      font="bold"
                      size={14}
                      color={COLORS.text}
                      marginBottom={8 * scaleH}>
                      Giá tối đa (%)
                    </Text>
                    <Text
                      size={12}
                      color={COLORS.textDescription}
                      marginBottom={8 * scaleH}>
                      Phần trăm trên giá hiện tại
                    </Text>
                    <SliderControl
                      value={localSettings.gridMaxPricePercent || 5.0}
                      onValueChange={value =>
                        updateLocalSetting('gridMaxPricePercent', value)
                      }
                      minimumValue={1.0}
                      maximumValue={20.0}
                      step={0.5}
                      suffix="%"
                    />
                  </View>
                </>
              )}

              {/* Fixed Price Mode */}
              {localSettings.gridPriceRangeMode === 'fixed' && (
                <>
                  <View style={styles.subSection}>
                    <Text
                      font="bold"
                      size={14}
                      color={COLORS.text}
                      marginBottom={8 * scaleH}>
                      Giá tối thiểu
                    </Text>
                    <Text
                      size={12}
                      color={COLORS.textDescription}
                      marginBottom={8 * scaleH}>
                      Giá tối thiểu cho grid trading
                    </Text>
                    <TextInput
                      value={localSettings.gridMinPrice?.toString() || ''}
                      onChangeText={(value: string) =>
                        updateLocalSetting(
                          'gridMinPrice',
                          parseFloat(value) || 0,
                        )
                      }
                      placeholder="Nhập giá tối thiểu"
                      keyboardType="numeric"
                      style={styles.priceInput}
                    />
                  </View>

                  <View style={styles.subSection}>
                    <Text
                      font="bold"
                      size={14}
                      color={COLORS.text}
                      marginBottom={8 * scaleH}>
                      Giá tối đa
                    </Text>
                    <Text
                      size={12}
                      color={COLORS.textDescription}
                      marginBottom={8 * scaleH}>
                      Giá tối đa cho grid trading
                    </Text>
                    <TextInput
                      value={localSettings.gridMaxPrice?.toString() || ''}
                      onChangeText={(value: string) =>
                        updateLocalSetting(
                          'gridMaxPrice',
                          parseFloat(value) || 0,
                        )
                      }
                      placeholder="Nhập giá tối đa"
                      keyboardType="numeric"
                      style={styles.priceInput}
                    />
                  </View>
                </>
              )}

              {/* Validation Warning */}
              {localSettings.gridPriceRangeMode === 'fixed' &&
                (localSettings.gridMinPrice || 0) > 0 &&
                (localSettings.gridMaxPrice || 0) > 0 &&
                (localSettings.gridMinPrice || 0) >=
                  (localSettings.gridMaxPrice || 0) && (
                  <View style={styles.warningContainer}>
                    <Text size={12} color={COLORS.warning}>
                      ⚠️ Giá tối thiểu phải nhỏ hơn giá tối đa
                    </Text>
                  </View>
                )}
            </View>
          </>
        )}

        {/* Advanced Settings - Phân biệt theo chiến lược */}
        <View style={styles.section}>
          <SwitchControl
            title="Volume Breakout"
            value={localSettings.volumeBreakout || true}
            onValueChange={value => updateLocalSetting('volumeBreakout', value)}
            description={
              localSettings.strategyType === 'Scalping'
                ? 'Quan trọng cho Scalping - phát hiện volume spike'
                : localSettings.strategyType === 'Swing'
                ? 'Xác nhận tín hiệu Swing với volume cao'
                : 'Sử dụng volume breakout để xác nhận tín hiệu'
            }
          />
        </View>

        {/* Avoid Sideway - Chỉ hiển thị cho Trend và Swing */}
        {(localSettings.strategyType === 'Trend' ||
          localSettings.strategyType === 'Swing') && (
          <View style={styles.section}>
            <SwitchControl
              title="Avoid Sideway"
              value={localSettings.avoidSideway || true}
              onValueChange={value => updateLocalSetting('avoidSideway', value)}
              description="Tránh giao dịch khi thị trường sideway (chỉ cho Trend & Swing)"
            />
          </View>
        )}

        {/* Multi Timeframe - Chỉ hiển thị cho Trend và Swing */}
        {(localSettings.strategyType === 'Trend' ||
          localSettings.strategyType === 'Swing') && (
          <View style={styles.section}>
            <SwitchControl
              title="Multi Timeframe"
              value={localSettings.multiTimeframe || false}
              onValueChange={value =>
                updateLocalSetting('multiTimeframe', value)
              }
              description="Xác nhận tín hiệu trên nhiều timeframe (chỉ cho Trend & Swing)"
            />
          </View>
        )}
      </View>
    </ScrollView>
  );

  const renderOrderSettings = () => (
    <ScrollView
      style={styles.tabScrollView}
      showsVerticalScrollIndicator={false}>
      <View style={styles.tabContent}>
        {/* Leverage Settings */}
        <View style={styles.section}>
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginBottom={8 * scaleH}>
            Leverage
          </Text>
          <Text
            size={12}
            color={COLORS.textDescription}
            marginBottom={12 * scaleH}>
            Mức đòn bẩy cho trading (1x = không đòn bẩy)
          </Text>
          <SliderControl
            value={localSettings.leverage || 5}
            onValueChange={value => updateLocalSetting('leverage', value)}
            minimumValue={1}
            maximumValue={100}
            step={1}
            suffix="x"
          />
        </View>

        {/* Volume Mode */}
        <View style={styles.section}>
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginBottom={8 * scaleH}>
            Volume Mode
          </Text>
          <Text
            size={12}
            color={COLORS.textDescription}
            marginBottom={12 * scaleH}>
            Cách tính toán khối lượng giao dịch
          </Text>
          <RadioButton
            options={[
              {
                value: '% Balance',
                label: '% Balance',
                description: 'Phần trăm số dư tài khoản',
              },
              {
                value: 'Fixed Volume',
                label: 'Fixed Volume',
                description: 'Khối lượng cố định',
              },
            ]}
            value={localSettings.volumeMode || '% Balance'}
            onValueChange={(value: string) =>
              updateLocalSetting('volumeMode', value)
            }
            orientation="vertical"
          />
        </View>

        {/* Volume Allocation */}
        <View style={styles.section}>
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginBottom={8 * scaleH}>
            Volume Allocation (%)
          </Text>
          <Text
            size={12}
            color={COLORS.textDescription}
            marginBottom={12 * scaleH}>
            Phần trăm vốn phân bổ cho mỗi lệnh
          </Text>
          <SliderControl
            value={localSettings.percentAllocation || 2}
            onValueChange={value =>
              updateLocalSetting('percentAllocation', value)
            }
            minimumValue={0.1}
            maximumValue={10}
            step={0.1}
            suffix="%"
          />
        </View>

        {/* Fixed Volume */}
        {localSettings.volumeMode === 'Fixed Volume' && (
          <View style={styles.section}>
            <Text
              font="bold"
              size={16}
              color={COLORS.text}
              marginBottom={8 * scaleH}>
              Fixed Volume (USDT)
            </Text>
            <Text
              size={12}
              color={COLORS.textDescription}
              marginBottom={12 * scaleH}>
              Khối lượng cố định cho mỗi lệnh
            </Text>
            <SliderControl
              value={localSettings.fixedVolume || 100}
              onValueChange={value => updateLocalSetting('fixedVolume', value)}
              minimumValue={10}
              maximumValue={10000}
              step={10}
              suffix=" USDT"
            />
          </View>
        )}

        {/* Order Type */}
        <View style={styles.section}>
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginBottom={8 * scaleH}>
            Order Type
          </Text>
          <Text
            size={12}
            color={COLORS.textDescription}
            marginBottom={12 * scaleH}>
            Loại lệnh để thực hiện giao dịch
          </Text>
          <RadioButton
            options={[
              {
                value: 'Market',
                label: 'Market Order',
                description: 'Lệnh thị trường - thực hiện ngay lập tức',
              },
              {
                value: 'Limit',
                label: 'Limit Order',
                description: 'Lệnh giới hạn - chờ giá phù hợp',
              },
            ]}
            value={localSettings.orderType || 'Market'}
            onValueChange={(value: string) =>
              updateLocalSetting('orderType', value)
            }
            orientation="vertical"
          />
        </View>

        {/* Take Profit Settings */}
        <View style={styles.section}>
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginBottom={8 * scaleH}>
            Take Profit Count
          </Text>
          <Text
            size={12}
            color={COLORS.textDescription}
            marginBottom={12 * scaleH}>
            Số lệnh Take Profit để chốt lời từng phần
          </Text>
          <SliderControl
            value={localSettings.takeProfitCount || 3}
            onValueChange={value =>
              updateLocalSetting('takeProfitCount', value)
            }
            minimumValue={1}
            maximumValue={5}
            step={1}
          />
        </View>

        {/* Trailing Stop */}
        <View style={styles.section}>
          <SwitchControl
            title="Trailing Stop"
            value={localSettings.trailingStop || false}
            onValueChange={value => updateLocalSetting('trailingStop', value)}
            description="Tự động điều chỉnh stop loss theo giá"
          />
        </View>

        {localSettings.trailingStop && (
          <View style={styles.section}>
            <Text
              font="bold"
              size={16}
              color={COLORS.text}
              marginBottom={8 * scaleH}>
              Trailing Step (%)
            </Text>
            <Text
              size={12}
              color={COLORS.textDescription}
              marginBottom={12 * scaleH}>
              Bước trailing stop theo phần trăm
            </Text>
            <SliderControl
              value={localSettings.trailingStepPercent || 0.5}
              onValueChange={value =>
                updateLocalSetting('trailingStepPercent', value)
              }
              minimumValue={0.1}
              maximumValue={2.0}
              step={0.1}
              suffix="%"
            />
          </View>
        )}

        {/* Break Even */}
        <View style={styles.section}>
          <SwitchControl
            title="Break Even"
            value={localSettings.breakEven || false}
            onValueChange={value => updateLocalSetting('breakEven', value)}
            description="Tự động chuyển stop loss về điểm hòa vốn"
          />
        </View>

        {localSettings.breakEven && (
          <View style={styles.section}>
            <Text
              font="bold"
              size={16}
              color={COLORS.text}
              marginBottom={8 * scaleH}>
              Break Even Trigger (RR)
            </Text>
            <Text
              size={12}
              color={COLORS.textDescription}
              marginBottom={12 * scaleH}>
              Risk/Reward ratio để kích hoạt break even
            </Text>
            <SliderControl
              value={localSettings.breakEvenTriggerRR || 1.5}
              onValueChange={value =>
                updateLocalSetting('breakEvenTriggerRR', value)
              }
              minimumValue={1.0}
              maximumValue={3.0}
              step={0.1}
              suffix=" RR"
            />
          </View>
        )}
      </View>
    </ScrollView>
  );

  const renderTradingPairs = () => (
    <ScrollView
      style={styles.tabScrollView}
      showsVerticalScrollIndicator={false}>
      <View style={styles.tabContent}>
        <View style={styles.section}>
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginBottom={8 * scaleH}>
            Whitelist
          </Text>
          <Text
            size={12}
            color={COLORS.textDescription}
            marginBottom={12 * scaleH}>
            Danh sách các symbol được phép trading
          </Text>
          <ChipInput
            chips={localSettings.whitelist || []}
            onChipsChange={(chips: string[]) =>
              updateLocalSetting('whitelist', chips)
            }
            placeholder="Nhập symbol để thêm vào whitelist..."
          />
        </View>

        <View style={styles.section}>
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginBottom={8 * scaleH}>
            Blacklist
          </Text>
          <Text
            size={12}
            color={COLORS.textDescription}
            marginBottom={12 * scaleH}>
            Danh sách các symbol bị cấm trading
          </Text>
          <ChipInput
            chips={localSettings.blacklist || []}
            onChipsChange={(chips: string[]) =>
              updateLocalSetting('blacklist', chips)
            }
            placeholder="Nhập symbol để thêm vào blacklist..."
          />
        </View>

        <View style={styles.section}>
          <Text
            font="bold"
            size={16}
            color={COLORS.text}
            marginBottom={8 * scaleH}>
            Max Concurrent Positions
          </Text>
          <Text
            size={12}
            color={COLORS.textDescription}
            marginBottom={12 * scaleH}>
            Số position tối đa cùng lúc
          </Text>
          <SliderControl
            value={localSettings.maxConcurrentPositions || 5}
            onValueChange={value =>
              updateLocalSetting('maxConcurrentPositions', value)
            }
            minimumValue={1}
            maximumValue={20}
            step={1}
          />
        </View>
      </View>
    </ScrollView>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'info':
        return renderBotInfo();
      case 'strategy':
        return renderStrategySettings();
      case 'orders':
        return renderOrderSettings();
      case 'pairs':
        return renderTradingPairs();
      default:
        return renderBotInfo();
    }
  };

  if (!currentSettings) {
    return (
      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="pageSheet">
        <LayoutContainer noBottomSafeArea>
          <View style={styles.loadingContainer}>
            <Text
              font="bold"
              size={18}
              color={COLORS.text}
              marginBottom={8 * scaleH}>
              Đang tải cài đặt...
            </Text>
            <Text size={14} color={COLORS.textDescription}>
              {isNewBot
                ? 'Đang load default settings'
                : 'Đang load bot settings'}
            </Text>
          </View>
        </LayoutContainer>
      </Modal>
    );
  }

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
          <View style={styles.modalHeader}>
            <View style={styles.headerLeft}>
              <TouchableOpacity onPress={handleCancel}>
                <Icon name="arrow-left" size={24} color={COLORS.text} />
              </TouchableOpacity>

              <View style={styles.headerTitle}>
                <Text font="bold" size={18} color={COLORS.text}>
                  {isNewBot ? 'Tạo Bot mới' : 'Cấu hình Bot'}
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {isNewBot
                    ? 'Clone từ Master Settings'
                    : bot?.name || 'Bot Settings'}
                </Text>
              </View>
            </View>

            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={handleSave}
                disabled={!hasChanges || isLoading}
                style={[
                  styles.saveButton,
                  {
                    backgroundColor:
                      hasChanges && !isLoading
                        ? COLORS.buttonColor
                        : COLORS.inputPlaceHolder,
                  },
                ]}>
                {isLoading ? (
                  <Text size={14} color={COLORS.text} font="medium">
                    Đang lưu...
                  </Text>
                ) : (
                  <Text size={14} color={COLORS.text} font="medium">
                    Lưu
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Tab Bar */}
          {renderTabBar()}

          {/* Tab Content */}
          <Animated.View style={{flex: 1, opacity: fadeAnim}}>
            {renderTabContent()}
          </Animated.View>
        </LayoutContainer>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16 * scaleH,
    paddingVertical: 12 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.darkerColor,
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
    gap: 12 * scaleH,
  },
  saveButton: {
    paddingHorizontal: 12 * scaleH,
    paddingVertical: 6 * scaleH,
    borderRadius: 6 * scaleH,
  },
  tabBar: {
    marginTop: 12 * scaleH,
    paddingBottom: 12 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.darkerColor,
  },
  tabScrollContent: {
    paddingHorizontal: 16 * scaleH,
  },
  tabButton: {
    backgroundColor: 'transparent',
    paddingVertical: 12 * scaleH,
    paddingHorizontal: 16 * scaleH,
    borderRadius: 8 * scaleH,
    marginHorizontal: 4 * scaleH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100 * scaleH,
    position: 'relative',
  },
  activeTabButton: {
    backgroundColor: COLORS.buttonColor,
  },
  tabIndicator: {
    position: 'absolute',
    bottom: -12 * scaleH,
    left: '50%',
    marginLeft: -4 * scaleH,
    width: 8 * scaleH,
    height: 8 * scaleH,
    borderRadius: 4 * scaleH,
    backgroundColor: COLORS.buttonColor,
  },
  tabScrollView: {
    flex: 1,
  },
  tabContent: {
    padding: 20 * scaleH,
  },
  section: {
    marginBottom: 20 * scaleH,
  },
  textInput: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 12 * scaleH,
    color: COLORS.text,
    fontSize: 16 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.inputPlaceHolder,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40 * scaleH,
  },
  strategyInfoContainer: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 12 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.buttonColor,
  },
  statusContainer: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 12 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.inputPlaceHolder,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingInfo: {
    flex: 1,
  },
  optionContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 4 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.darkerColor,
  },
  optionButton: {
    flex: 1,
    paddingVertical: 8 * scaleH,
    paddingHorizontal: 12 * scaleH,
    borderRadius: 6 * scaleH,
    alignItems: 'center',
  },
  optionButtonActive: {
    backgroundColor: COLORS.primaryColor,
  },
  toggleContainer: {
    marginBottom: 16 * scaleH,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 4 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.darkerColor,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8 * scaleH,
    paddingHorizontal: 12 * scaleH,
    borderRadius: 6 * scaleH,
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: COLORS.buttonColor,
  },
  subSection: {
    marginTop: 16 * scaleH,
    paddingLeft: 12 * scaleH,
    borderLeftWidth: 2,
    borderLeftColor: COLORS.buttonColor,
  },
  priceInput: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 12 * scaleH,
    color: COLORS.text,
    fontSize: 16 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.inputPlaceHolder,
  },
  warningContainer: {
    marginTop: 12 * scaleH,
    padding: 12 * scaleH,
    backgroundColor: COLORS.warning + '20',
    borderRadius: 8 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.warning,
  },
});

export default BotConfigModal;
