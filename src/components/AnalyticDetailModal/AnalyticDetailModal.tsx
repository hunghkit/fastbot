import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
} from 'react-native';
import LayoutContainer from '../Layout/LayoutContainer';
import Text from '../Text/Text';
import {Icon} from '../Icon';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import {useBotManagement, useBots} from '../../store/botManagement/hooks';
import BotLogsDisplay from '../BotLogsDisplay/BotLogsDisplay';
import BotLoggingDemo from '../BotLoggingDemo/BotLoggingDemo';
import TechnicalIndicatorsDisplay from '../TechnicalIndicatorsDisplay';
import {useTechnicalAnalysis} from '../../hooks/useExchangeData';
import {useBotLogging} from '../../store/botLogs/hooks';

interface AnalyticDetailModalProps {
  visible: boolean;
  onClose: () => void;
  botId: string;
}

const AnalyticDetailModal: React.FC<AnalyticDetailModalProps> = ({
  visible,
  onClose,
  botId,
}) => {
  const {updateBotStatus, updateBotSettings, deleteBot} = useBotManagement();
  const {bots} = useBots();
  const {logAnalysis, logCalculation, logTrade, logSystem, logStrategy} =
    useBotLogging(botId);

  const [activeTab, setActiveTab] = useState<'overview' | 'logs' | 'settings'>(
    'overview',
  );

  const bot = bots.find(b => b.id === botId);

  // Phần tử con: Phân tích 1 symbol theo cấu hình và trả về gợi ý
  const SymbolScanCard: React.FC<{
    exchangeKey: string;
    symbol: string;
    settings: any;
  }> = ({exchangeKey, symbol, settings}) => {
    const {hasData, indicators, ema21, ema50, rsi, adx} = useTechnicalAnalysis(
      exchangeKey,
      symbol,
      settings,
    );

    // Tính toán khuyến nghị đơn giản dựa trên EMA21/EMA50, RSI, ADX
    const currentPrice = indicators?.currentPrice || 0;
    let signal: 'LONG' | 'SHORT' | 'WAIT' = 'WAIT';
    let reasons: string[] = [];

    if (hasData && currentPrice > 0) {
      if (ema21 && ema50) {
        if (ema21 > ema50) {
          signal = 'LONG';
          reasons.push('EMA21 > EMA50');
        } else if (ema21 < ema50) {
          signal = 'SHORT';
          reasons.push('EMA21 < EMA50');
        }
      }
      if (rsi) {
        if (rsi > 70) reasons.push('RSI quá mua');
        if (rsi < 30) reasons.push('RSI quá bán');
      }
      if (adx) {
        reasons.push(`ADX ${adx.toFixed(1)}`);
      }
    }

    // Entry/SL/TP đơn giản theo riskPerTrade và takeProfitCount
    const riskPercent = settings?.riskPerTrade || 2;
    const tpCount = settings?.takeProfitCount || 2;
    const entryPrice = currentPrice;
    const riskAmount = entryPrice * (riskPercent / 100);
    const stopLoss =
      signal === 'SHORT' ? entryPrice + riskAmount : entryPrice - riskAmount;
    const takeProfits = Array.from({length: tpCount}, (_, i) => {
      const ratio = i + 1;
      return {
        id: `tp_${ratio}`,
        price:
          signal === 'SHORT'
            ? entryPrice - ratio * riskAmount
            : entryPrice + ratio * riskAmount,
        ratio,
      };
    });

    return (
      <View style={styles.scanCard}>
        <View style={styles.scanCardHeader}>
          <Text font="bold" size={14} color="white">
            {exchangeKey.toUpperCase()} • {symbol}
          </Text>
          <Text
            size={12}
            color={
              signal === 'LONG'
                ? COLORS.textGreen
                : signal === 'SHORT'
                ? COLORS.warning
                : COLORS.textDescription
            }>
            {signal === 'LONG'
              ? 'Gợi ý: LONG'
              : signal === 'SHORT'
              ? 'Gợi ý: SHORT'
              : 'Chờ đợi'}
          </Text>
        </View>
        <View style={styles.scanRow}>
          <Text size={12} color={COLORS.textDescription}>
            Entry
          </Text>
          <Text font="medium" size={12} color="white">
            ${entryPrice ? entryPrice.toFixed(2) : 'N/A'}
          </Text>
        </View>
        <View style={styles.scanRow}>
          <Text size={12} color={COLORS.textDescription}>
            SL ({riskPercent}%)
          </Text>
          <Text font="medium" size={12} color={COLORS.warning}>
            ${stopLoss ? stopLoss.toFixed(2) : 'N/A'}
          </Text>
        </View>
        <View style={styles.scanTPs}>
          {takeProfits.map(tp => (
            <View key={tp.id} style={styles.tpItem}>
              <Text size={11} color={COLORS.textDescription}>
                TP {tp.ratio}
              </Text>
              <Text font="medium" size={12} color={COLORS.textGreen}>
                ${tp.price.toFixed(2)}
              </Text>
            </View>
          ))}
        </View>
        {reasons.length > 0 && (
          <View style={styles.scanReasons}>
            {reasons.slice(0, 3).map((r, i) => (
              <View key={i} style={styles.reasonPill}>
                <Text size={10} color={COLORS.textDescription}>
                  {r}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  // Helper function to extract exchange key from exchange ID
  const getExchangeKey = (exchangeId: string) => {
    return exchangeId.split('_')[0];
  };

  useEffect(() => {
    if (!bot && visible) {
      Alert.alert('Lỗi', 'Không tìm thấy bot', [
        {text: 'OK', onPress: onClose},
      ]);
      return;
    }

    // Set navigation title
    if (bot) {
      console.log('Bot loaded:', bot.name);
    }
  }, [bot, visible, onClose]);

  const handleStartBot = () => {
    if (bot) {
      updateBotStatus(bot.id, 'running');
      logSystem(`Bot ${bot.name} đã được khởi động`);
    }
  };

  const handleStopBot = () => {
    if (bot) {
      updateBotStatus(bot.id, 'stopped');
      logSystem(`Bot ${bot.name} đã được dừng`);
    }
  };

  const handleDeleteBot = () => {
    Alert.alert(
      'Xác nhận xóa',
      `Bạn có chắc chắn muốn xóa bot "${bot?.name}"?`,
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            if (bot) {
              deleteBot(bot.id);
              logSystem(`Bot ${bot.name} đã được xóa`);
              onClose();
            }
          },
        },
      ],
    );
  };

  const renderHeader = () => {
    if (!bot) return null;

    return (
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={onClose}>
            <Icon name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>

          <View style={styles.headerTitle}>
            <Text font="bold" size={18} color="white">
              {bot.name}
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {getExchangeKey(bot.exchange)} • {bot.symbol}
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={bot.status === 'running' ? handleStopBot : handleStartBot}
            style={[
              styles.actionButton,
              {
                backgroundColor:
                  bot.status === 'running' ? COLORS.warning : COLORS.textGreen,
              },
            ]}>
            <Icon
              name={bot.status === 'running' ? 'pause' : 'play'}
              size={16}
              color="white"
            />
            <Text size={12} color="white" marginLeft={4 * scaleW}>
              {bot.status === 'running' ? 'Dừng' : 'Chạy'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleDeleteBot}
            style={[styles.actionButton, {backgroundColor: COLORS.warning}]}>
            <Icon name="trash-2" size={16} color="white" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderTabs = () => {
    return (
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'overview' && styles.activeTab]}
          onPress={() => {
            console.log('Tab pressed:', 'overview');
            setActiveTab('overview');
          }}>
          <Icon
            name="bar-chart-2"
            size={16}
            color={activeTab === 'overview' ? 'white' : COLORS.textDescription}
          />
          <Text
            size={12}
            color={activeTab === 'overview' ? 'white' : COLORS.textDescription}
            marginLeft={4 * scaleW}>
            Tổng quan
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'logs' && styles.activeTab]}
          onPress={() => {
            console.log('Tab pressed:', 'logs');
            setActiveTab('logs');
          }}>
          <Icon
            name="file"
            size={16}
            color={activeTab === 'logs' ? 'white' : COLORS.textDescription}
          />
          <Text
            size={12}
            color={activeTab === 'logs' ? 'white' : COLORS.textDescription}
            marginLeft={4 * scaleW}>
            Logs
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'settings' && styles.activeTab]}
          onPress={() => {
            console.log('Tab pressed:', 'settings');
            setActiveTab('settings');
          }}>
          <Icon
            name="settings"
            size={16}
            color={activeTab === 'settings' ? 'white' : COLORS.textDescription}
          />
          <Text
            size={12}
            color={activeTab === 'settings' ? 'white' : COLORS.textDescription}
            marginLeft={4 * scaleW}>
            Cài đặt
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderOverview = () => {
    console.log('Rendering Overview tab');
    if (!bot) return null;

    return (
      <ScrollView
        style={styles.tabContent}
        showsVerticalScrollIndicator={false}>
        {/* Technical Indicators - Always visible outside tabs */}
        <TechnicalIndicatorsDisplay
          exchangeId={getExchangeKey(bot.exchange)}
          symbol={bot.symbol}
          bot={bot}
        />

        {/* Scan danh sách whitelist theo cấu hình */}
        <View style={styles.settingsContainer}>
          <Text font="bold" size={16} color="white" marginBottom={12 * scaleH}>
            Gợi ý giao dịch từ danh sách
          </Text>
          <View style={styles.scanGrid}>
            {(bot.settings?.whitelist || [bot.symbol]).map((sym: string) => (
              <SymbolScanCard
                key={sym}
                exchangeKey={getExchangeKey(bot.exchange)}
                symbol={sym}
                settings={bot.settings}
              />
            ))}
          </View>
        </View>

        <View style={styles.infoContainer}>
          <Text font="bold" size={16} color="white" marginBottom={12 * scaleH}>
            Thông tin Bot: {bot.strategy}
          </Text>

          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text size={12} color={COLORS.textDescription}>
                Exchange
              </Text>
              <Text font="medium" size={14} color="white">
                {getExchangeKey(bot.exchange)}
              </Text>
            </View>

            <View style={styles.infoItem}>
              <Text size={12} color={COLORS.textDescription}>
                Symbol
              </Text>
              <Text font="medium" size={14} color="white">
                {bot.symbol}
              </Text>
            </View>

            <View style={styles.infoItem}>
              <Text size={12} color={COLORS.textDescription}>
                Ngày tạo
              </Text>
              <Text font="medium" size={14} color="white">
                {bot.createdAt}
              </Text>
            </View>

            <View style={styles.infoItem}>
              <Text size={12} color={COLORS.textDescription}>
                Hoạt động cuối
              </Text>
              <Text font="medium" size={14} color="white">
                {bot.lastActive}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderLogs = () => {
    return (
      <View style={styles.tabContent}>
        <BotLogsDisplay botId={botId} />
      </View>
    );
  };

  const renderSettings = () => {
    console.log('Rendering Settings tab');
    console.log('Bot settings:', bot?.settings);
    if (!bot) return null;

    return (
      <ScrollView
        style={styles.tabContent}
        showsVerticalScrollIndicator={false}>
        {/* Basic Bot Settings */}
        <View style={styles.settingsContainer}>
          <Text font="bold" size={16} color="white" marginBottom={12 * scaleH}>
            Thông tin cơ bản
          </Text>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Chiến lược
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.settings?.strategyType || bot.strategy || 'Manual'}
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Timeframe chính
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.settings?.mainTimeframe || '1h'}
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Exchange
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {getExchangeKey(bot.exchange)}
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Symbol
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.symbol}
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Ngày tạo
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.createdAt}
            </Text>
          </View>
        </View>

        {/* Risk Management */}
        <View style={styles.settingsContainer}>
          <Text font="bold" size={16} color="white" marginBottom={12 * scaleH}>
            Quản lý rủi ro
          </Text>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Risk per Trade
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.settings?.riskPerTrade || 2}%
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Risk Reward Ratio
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.settings?.riskRewardRatio || 2}:1
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Max Drawdown
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.settings?.maxDrawdown || 10}%
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Leverage
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.settings?.leverage || 1}x
            </Text>
          </View>
        </View>

        {/* Trading Settings */}
        <View style={styles.settingsContainer}>
          <Text font="bold" size={16} color="white" marginBottom={12 * scaleH}>
            Cài đặt giao dịch
          </Text>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Max Orders per Day
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.settings?.maxOrdersPerDay || 10}
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Order Type
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.settings?.orderType || 'Market'}
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Volume Mode
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.settings?.volumeMode || 'Fixed'}
            </Text>
          </View>

          {bot.settings?.volumeMode === 'fixed' &&
            bot.settings?.fixedVolume && (
              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  Fixed Volume
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  ${bot.settings.fixedVolume.toLocaleString()}
                </Text>
              </View>
            )}

          {bot.settings?.volumeMode === 'percentage' &&
            bot.settings?.percentAllocation && (
              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  Percent Allocation
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {bot.settings.percentAllocation}%
                </Text>
              </View>
            )}

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Trailing Stop
            </Text>
            <Text
              size={12}
              color={
                bot.settings?.trailingStop ? COLORS.textGreen : COLORS.warning
              }>
              {bot.settings?.trailingStop ? 'Bật' : 'Tắt'}
            </Text>
          </View>

          {bot.settings?.trailingStop && bot.settings?.trailingStepPercent && (
            <View style={styles.settingItem}>
              <Text size={14} color="white">
                Trailing Step
              </Text>
              <Text size={12} color={COLORS.textDescription}>
                {bot.settings.trailingStepPercent}%
              </Text>
            </View>
          )}

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Break Even
            </Text>
            <Text
              size={12}
              color={
                bot.settings?.breakEven ? COLORS.textGreen : COLORS.warning
              }>
              {bot.settings?.breakEven ? 'Bật' : 'Tắt'}
            </Text>
          </View>

          {bot.settings?.breakEven && bot.settings?.breakEvenTriggerRR && (
            <View style={styles.settingItem}>
              <Text size={14} color="white">
                Break Even Trigger
              </Text>
              <Text size={12} color={COLORS.textDescription}>
                {bot.settings.breakEvenTriggerRR}R
              </Text>
            </View>
          )}
        </View>

        {/* Take Profit Levels */}
        {bot.settings?.takeProfitCount && bot.settings.takeProfitCount > 0 && (
          <View style={styles.settingsContainer}>
            <Text
              font="bold"
              size={16}
              color="white"
              marginBottom={12 * scaleH}>
              Mức Take Profit
            </Text>

            {/* Generate TP levels based on takeProfitCount */}
            {Array.from({length: bot.settings.takeProfitCount}, (_, index) => {
              const ratio = index + 1; // 1R, 2R, 3R, etc.
              const percent = ratio * (bot.settings.riskPerTrade || 2); // Calculate percentage from risk

              return (
                <View key={index} style={styles.settingItem}>
                  <Text size={14} color="white">
                    TP {index + 1}
                  </Text>
                  <Text size={12} color={COLORS.textDescription}>
                    {ratio}R ({percent}%)
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        {/* DCA Settings */}
        <View style={styles.settingsContainer}>
          <Text font="bold" size={16} color="white" marginBottom={12 * scaleH}>
            Cài đặt DCA
          </Text>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Trạng thái DCA
            </Text>
            <Text
              size={12}
              color={
                bot.settings?.dcaEnabled ? COLORS.textGreen : COLORS.warning
              }>
              {bot.settings?.dcaEnabled ? 'Bật' : 'Tắt'}
            </Text>
          </View>

          {bot.settings?.dcaEnabled && bot.settings?.dcaMode && (
            <View style={styles.settingItem}>
              <Text size={14} color="white">
                Chế độ DCA
              </Text>
              <Text size={12} color={COLORS.textDescription}>
                {bot.settings.dcaMode === 'price'
                  ? 'Giá cố định'
                  : '% theo TP gần nhất'}
              </Text>
            </View>
          )}

          {bot.settings?.dcaEnabled &&
            bot.settings?.dcaMode === 'price' &&
            bot.settings?.dcaPrice && (
              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  Giá DCA
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  ${bot.settings.dcaPrice.toLocaleString()}
                </Text>
              </View>
            )}

          {bot.settings?.dcaEnabled &&
            bot.settings?.dcaMode === 'percentage' &&
            bot.settings?.dcaPercentage && (
              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  Phần trăm DCA
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {bot.settings.dcaPercentage}%
                </Text>
              </View>
            )}

          {bot.settings?.dcaEnabled && bot.settings?.dcaLevels && (
            <View style={styles.settingItem}>
              <Text size={14} color="white">
                Số cấp độ DCA
              </Text>
              <Text size={12} color={COLORS.textDescription}>
                {bot.settings.dcaLevels} levels
              </Text>
            </View>
          )}

          {bot.settings?.dcaEnabled && bot.settings?.dcaStepPercent && (
            <View style={styles.settingItem}>
              <Text size={14} color="white">
                Bước DCA
              </Text>
              <Text size={12} color={COLORS.textDescription}>
                {bot.settings.dcaStepPercent}%
              </Text>
            </View>
          )}
        </View>

        {/* Stop Loss Settings */}
        <View style={styles.settingsContainer}>
          <Text font="bold" size={16} color="white" marginBottom={12 * scaleH}>
            Cài đặt Stop Loss
          </Text>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Chế độ Stop Loss
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.settings?.stopLossMode === 'price'
                ? 'Giá cố định'
                : bot.settings?.stopLossMode === 'supply_demand'
                ? 'Supply/Demand'
                : 'Theo Risk %'}
            </Text>
          </View>

          {bot.settings?.stopLossMode === 'price' &&
            bot.settings?.stopLossPrice && (
              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  Giá Stop Loss
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  ${bot.settings.stopLossPrice.toLocaleString()}
                </Text>
              </View>
            )}

          {bot.settings?.stopLossMode === 'supply_demand' && (
            <>
              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  Supply/Demand SL
                </Text>
                <Text
                  size={12}
                  color={
                    bot.settings?.stopLossSupplyDemandEnabled
                      ? COLORS.textGreen
                      : COLORS.warning
                  }>
                  {bot.settings?.stopLossSupplyDemandEnabled ? 'Bật' : 'Tắt'}
                </Text>
              </View>

              {bot.settings?.stopLossSupplyDemandEnabled &&
                bot.settings?.stopLossCandles && (
                  <View style={styles.settingItem}>
                    <Text size={14} color="white">
                      Số nến phân tích
                    </Text>
                    <Text size={12} color={COLORS.textDescription}>
                      {bot.settings.stopLossCandles} nến
                    </Text>
                  </View>
                )}
            </>
          )}
        </View>

        {/* Technical Indicators */}
        <View style={styles.settingsContainer}>
          <Text font="bold" size={16} color="white" marginBottom={12 * scaleH}>
            Chỉ báo kỹ thuật
          </Text>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              EMA Periods
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.settings?.emaSettings?.join(', ') || '21, 50, 89, 200'}
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              RSI Period
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.settings?.rsiPeriod || 14}
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              ADX Period
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.settings?.adxPeriod || 14}
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Supply/Demand Candles
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.settings?.stopLossCandles || 20} candles
            </Text>
          </View>
        </View>

        {/* Advanced Settings */}
        <View style={styles.settingsContainer}>
          <Text font="bold" size={16} color="white" marginBottom={12 * scaleH}>
            Cài đặt nâng cao
          </Text>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Auto Trading
            </Text>
            <Text size={12} color={COLORS.warning}>
              Tắt
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Notifications
            </Text>
            <Text size={12} color={COLORS.textGreen}>
              Bật
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Save Backtest
            </Text>
            <Text
              size={12}
              color={
                bot.settings?.saveBacktest ? COLORS.textGreen : COLORS.warning
              }>
              {bot.settings?.saveBacktest ? 'Bật' : 'Tắt'}
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Last Updated
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.createdAt || 'Không có thông tin'}
            </Text>
          </View>
        </View>
      </ScrollView>
    );
  };

  if (!bot) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="formSheet">
      <LayoutContainer noBottomSafeArea>
        {renderHeader()}
        {renderTabs()}
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'logs' && renderLogs()}
        {activeTab === 'settings' && renderSettings()}
        {/* Bot Logging Demo - runs in background */}
        {bot && (
          <BotLoggingDemo bot={bot} isRunning={bot.status === 'running'} />
        )}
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
    gap: 8 * scaleH,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8 * scaleH,
    paddingVertical: 6 * scaleH,
    borderRadius: 6 * scaleH,
  },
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
  infoContainer: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 20 * scaleH,
    marginBottom: 20 * scaleH,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  infoItem: {
    width: '48%',
    marginBottom: 12 * scaleH,
  },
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
    paddingVertical: 8 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.darkColor,
  },
  dangerZone: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 20 * scaleH,
    marginBottom: 20 * scaleH,
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12 * scaleH,
    paddingHorizontal: 16 * scaleH,
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
  },
  // Scan styles
  scanGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  scanCard: {
    width: '48%',
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 12 * scaleH,
    marginBottom: 12 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.inputPlaceHolder,
  },
  scanCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8 * scaleH,
  },
  scanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2 * scaleH,
  },
  scanTPs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6 * scaleH,
  },
  tpItem: {
    alignItems: 'flex-start',
  },
  scanReasons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6 * scaleW,
    marginTop: 8 * scaleH,
  },
  reasonPill: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    paddingHorizontal: 8 * scaleW,
    paddingVertical: 4 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.inputPlaceHolder,
  },
});

export default AnalyticDetailModal;
