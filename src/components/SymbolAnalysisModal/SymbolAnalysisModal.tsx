import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
  RefreshControl,
} from 'react-native';
import {useSelector} from 'react-redux';
import LayoutContainer from '../Layout/LayoutContainer';
import Text from '../Text/Text';
import {Icon} from '../Icon';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import {useBotSettings} from '../../store/botSettings/hooks';
import {useMultiExchangeData} from '../../hooks/useMultiExchangeData';
import {selectActiveExchanges} from '../../store/exchange/selectors';
import {
  useBotManagement,
  useBots,
  useBotStats,
  useMasterSettings,
} from '../../store/botManagement/hooks';
import {Bot, BotSettings} from '../../store/botManagement';
import BotConfigModal from '../BotConfigModal/BotConfigModal';
import AnalyticDetailModal from '../AnalyticDetailModal';
import TechnicalIndicatorsDisplay from '../TechnicalIndicatorsDisplay';
import ScanConfigModal from '../ScanConfigModal';

interface SymbolAnalysisModalProps {
  visible: boolean;
  onClose: () => void;
  symbol: string;
}

const SymbolAnalysisModal: React.FC<SymbolAnalysisModalProps> = ({
  visible,
  onClose,
  symbol,
}) => {
  const {botSettings, updateSettings} = useBotSettings();
  const {positions, orders, loading, fetchAllData} = useMultiExchangeData();
  const activeExchanges = useSelector(selectActiveExchanges);

  // Redux hooks
  const {
    addBot,
    deleteBot,
    updateBotStatus,
    updateBotSettings,
    createBotFromMaster,
    setMasterSettings,
  } = useBotManagement();

  const {bots, hasBots, botCount} = useBots();
  const stats = useBotStats();
  const {masterSettings, hasMasterSettings} = useMasterSettings();

  const [refreshing, setRefreshing] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showScanConfigModal, setShowScanConfigModal] = useState(false);
  const [selectedBot, setSelectedBot] = useState<Bot | null>(null);
  const [configModalType, setConfigModalType] = useState<'new' | 'edit'>('new');
  const [activeTab, setActiveTab] = useState<'overview' | 'strategy'>(
    'overview',
  );

  // Initialize master settings from botSettings
  useEffect(() => {
    if (!hasMasterSettings && botSettings) {
      const masterBotSettings = {
        id: 'master',
        name: 'Master Bot Settings',
        settings: {
          ...botSettings,
          // Ensure all required fields are present
          exchange: botSettings.exchange || 'binance',
          strategyType: botSettings.strategyType || 'Trend',
          supplyLevels: botSettings.supplyLevels || [],
          demandLevels: botSettings.demandLevels || [],
          supplyStrength: botSettings.supplyStrength || 50,
          demandStrength: botSettings.demandStrength || 50,
          stopLossMode: botSettings.stopLossMode || 'risk',
          stopLossPrice: botSettings.stopLossPrice || 0,
          stopLossCandles: botSettings.stopLossCandles || 20,
          stopLossSupplyDemandEnabled:
            botSettings.stopLossSupplyDemandEnabled || false,
          dcaLevels: botSettings.dcaLevels || 5,
          dcaStepPercent: botSettings.dcaStepPercent || 2.0,
          dcaMaxLevels: botSettings.dcaMaxLevels || 10,
          dcaEnabled: botSettings.dcaEnabled || false,
          dcaMode: botSettings.dcaMode || 'percentage',
          dcaPrice: botSettings.dcaPrice || 0,
          dcaPercentage: botSettings.dcaPercentage || 5,
          gridSpacing: botSettings.gridSpacing || 1.0,
          gridLevels: botSettings.gridLevels || 10,
          gridRebalancePercent: botSettings.gridRebalancePercent || 5.0,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setMasterSettings(masterBotSettings);
    }
  }, [hasMasterSettings, botSettings, setMasterSettings]);

  // Bot management functions
  const openCreateBotModal = useCallback(() => {
    setConfigModalType('new');
    setSelectedBot(null);
    setShowConfigModal(true);
  }, []);

  const openEditBotModal = useCallback((bot: Bot) => {
    setConfigModalType('edit');
    setSelectedBot(bot);
    setShowConfigModal(true);
  }, []);

  const openAnalyticDetailModal = useCallback((bot: Bot) => {
    setSelectedBot(bot);
    setShowDetailModal(true);
  }, []);

  const closeDetailModal = useCallback(() => {
    setShowDetailModal(false);
    setSelectedBot(null);
  }, []);

  const closeConfigModal = useCallback(() => {
    setShowConfigModal(false);
    setSelectedBot(null);
  }, []);

  const openScanConfigModal = useCallback(() => {
    setShowScanConfigModal(true);
  }, []);

  const closeScanConfigModal = useCallback(() => {
    setShowScanConfigModal(false);
  }, []);

  const deleteBotAction = useCallback(
    (botId: string) => {
      Alert.alert('Xác nhận xóa', 'Bạn có chắc chắn muốn xóa bot này?', [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            deleteBot(botId);
            Alert.alert('Thành công', 'Bot đã được xóa');
          },
        },
      ]);
    },
    [deleteBot],
  );

  const updateBotStatusAction = useCallback(
    (botId: string, status: 'stopped' | 'running' | 'paused') => {
      updateBotStatus(botId, status);
    },
    [updateBotStatus],
  );

  const updateBotSettingsAction = useCallback(
    (botId: string, settings: Partial<BotSettings>) => {
      updateBotSettings(botId, settings);
    },
    [updateBotSettings],
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchAllData();
    } catch (error) {
      console.error('Failed to refresh bot data:', error);
    } finally {
      setRefreshing(false);
    }
  }, [fetchAllData]);

  // Helper functions for analysis
  const getExchangeKey = (exchangeId: string) => {
    return exchangeId.split('_')[0];
  };

  const getBotsForSymbol = (symbol: string) => {
    return bots.filter(bot => bot.symbol === symbol);
  };

  const getBotsForAnalysis = () => {
    return getBotsForSymbol(symbol);
  };

  const handleBotControl = (
    botId: string,
    action: 'start' | 'stop' | 'pause',
  ) => {
    Alert.alert(
      'Xác nhận',
      `Bạn có chắc chắn muốn ${
        action === 'start'
          ? 'khởi động'
          : action === 'stop'
          ? 'dừng'
          : 'tạm dừng'
      } bot này?`,
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Xác nhận',
          onPress: () => {
            updateBotStatusAction(
              botId,
              action === 'start'
                ? 'running'
                : action === 'stop'
                ? 'stopped'
                : 'paused',
            );
          },
        },
      ],
    );
  };

  const getStatusColor = (status: 'stopped' | 'running' | 'paused') => {
    switch (status) {
      case 'running':
        return COLORS.textGreen;
      case 'paused':
        return COLORS.textYellow;
      case 'stopped':
        return COLORS.warning;
      default:
        return COLORS.textDescription;
    }
  };

  const getStatusText = (status: 'stopped' | 'running' | 'paused') => {
    switch (status) {
      case 'running':
        return 'Đang chạy';
      case 'paused':
        return 'Tạm dừng';
      case 'stopped':
        return 'Đã dừng';
      default:
        return 'Không xác định';
    }
  };

  // Bot Card Component
  const BotCard: React.FC<{bot: Bot}> = ({bot}) => (
    <TouchableOpacity
      style={styles.botCard}
      onPress={() => openAnalyticDetailModal(bot)}>
      <View style={styles.botCardHeader}>
        <View style={styles.botInfo}>
          <Text font="bold" size={16} color="white">
            {bot.name}
          </Text>
          <Text size={12} color={COLORS.textDescription}>
            {bot.strategy} • {bot.exchange} • {bot.symbol}
          </Text>
        </View>
        <View style={styles.botActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => openEditBotModal(bot)}>
            <Icon name="settings" size={16} color={COLORS.textDescription} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => deleteBotAction(bot.id)}>
            <Icon name="trash-2" size={16} color={COLORS.warning} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.botStatus}>
        <View
          style={[
            styles.statusIndicator,
            {backgroundColor: getStatusColor(bot.status)},
          ]}
        />
        <Text font="medium" size={14} color={getStatusColor(bot.status)}>
          {getStatusText(bot.status)}
        </Text>
      </View>

      <View style={styles.botStats}>
        <View style={styles.statItem}>
          <Text
            font="bold"
            size={14}
            color={bot.stats.totalPnl >= 0 ? COLORS.textGreen : COLORS.warning}>
            ${bot.stats.totalPnl.toFixed(2)}
          </Text>
          <Text size={10} color={COLORS.textDescription}>
            P&L
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text font="bold" size={14} color="white">
            {bot.stats.totalTrades}
          </Text>
          <Text size={10} color={COLORS.textDescription}>
            Lệnh
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text font="bold" size={14} color="white">
            {bot.stats.winRate.toFixed(1)}%
          </Text>
          <Text size={10} color={COLORS.textDescription}>
            Win Rate
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text
            font="bold"
            size={14}
            color={bot.stats.dailyPnl >= 0 ? COLORS.textGreen : COLORS.warning}>
            ${bot.stats.dailyPnl.toFixed(2)}
          </Text>
          <Text size={10} color={COLORS.textDescription}>
            Hôm nay
          </Text>
        </View>
      </View>

      <View style={styles.botControls}>
        {bot.status === 'stopped' && (
          <TouchableOpacity
            style={[styles.controlButton, styles.startButton]}
            onPress={() => handleBotControl(bot.id, 'start')}>
            <Icon name="play" size={16} color="white" />
            <Text font="medium" size={12} color="white" marginLeft={4 * scaleW}>
              Khởi động
            </Text>
          </TouchableOpacity>
        )}

        {bot.status === 'running' && (
          <>
            <TouchableOpacity
              style={[styles.controlButton, styles.pauseButton]}
              onPress={() => handleBotControl(bot.id, 'pause')}>
              <Icon name="pause" size={16} color="white" />
              <Text
                font="medium"
                size={12}
                color="white"
                marginLeft={4 * scaleW}>
                Tạm dừng
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.controlButton, styles.stopButton]}
              onPress={() => handleBotControl(bot.id, 'stop')}>
              <Icon name="stop" size={16} color="white" />
              <Text
                font="medium"
                size={12}
                color="white"
                marginLeft={4 * scaleW}>
                Dừng
              </Text>
            </TouchableOpacity>
          </>
        )}

        {bot.status === 'paused' && (
          <>
            <TouchableOpacity
              style={[styles.controlButton, styles.startButton]}
              onPress={() => handleBotControl(bot.id, 'start')}>
              <Icon name="play" size={16} color="white" />
              <Text
                font="medium"
                size={12}
                color="white"
                marginLeft={4 * scaleW}>
                Tiếp tục
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.controlButton, styles.stopButton]}
              onPress={() => handleBotControl(bot.id, 'stop')}>
              <Icon name="stop" size={16} color="white" />
              <Text
                font="medium"
                size={12}
                color="white"
                marginLeft={4 * scaleW}>
                Dừng
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <TouchableOpacity style={styles.backButton} onPress={onClose}>
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text font="bold" size={20} color="white" style={styles.headerTitle}>
          Phân tích {symbol}
        </Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.scanConfigButton}
            onPress={openScanConfigModal}>
            <Icon name="settings" size={20} color={COLORS.textDescription} />
            <Text
              size={12}
              color={COLORS.textDescription}
              marginLeft={4 * scaleW}>
              Scan
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderTabs = () => {
    const tabs = [
      {key: 'overview', label: 'Tổng quan', icon: 'bar-chart-2'},
      {key: 'strategy', label: 'Chiến lược', icon: 'settings'},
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
              size={16}
              color={activeTab === tab.key ? 'white' : COLORS.textDescription}
            />
            <Text
              size={12}
              color={activeTab === tab.key ? 'white' : COLORS.textDescription}
              marginLeft={4 * scaleW}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderOverview = () => {
    const botsForAnalysis = getBotsForAnalysis();

    return (
      <ScrollView
        style={styles.tabContent}
        showsVerticalScrollIndicator={false}>
        {/* Technical Indicators */}
        {activeExchanges.length > 0 && (
          <TechnicalIndicatorsDisplay
            exchangeId={getExchangeKey(activeExchanges[0].id)}
            symbol={symbol}
            bot={null}
          />
        )}

        {/* Analysis Stats */}
        <View style={styles.analysisStatsContainer}>
          <Text font="bold" size={18} color="white" marginBottom={16 * scaleH}>
            Thống kê phân tích
          </Text>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text font="bold" size={20} color="white">
                {botsForAnalysis.length}
              </Text>
              <Text size={12} color={COLORS.textDescription}>
                Bot cho symbol
              </Text>
            </View>

            <View style={styles.statCard}>
              <Text font="bold" size={20} color={COLORS.textGreen}>
                {botsForAnalysis.filter(bot => bot.status === 'running').length}
              </Text>
              <Text size={12} color={COLORS.textDescription}>
                Đang chạy
              </Text>
            </View>

            <View style={styles.statCard}>
              <Text font="bold" size={20} color={COLORS.textYellow}>
                {botsForAnalysis.filter(bot => bot.status === 'paused').length}
              </Text>
              <Text size={12} color={COLORS.textDescription}>
                Tạm dừng
              </Text>
            </View>

            <View style={styles.statCard}>
              <Text font="bold" size={20} color={COLORS.warning}>
                {botsForAnalysis.filter(bot => bot.status === 'stopped').length}
              </Text>
              <Text size={12} color={COLORS.textDescription}>
                Đã dừng
              </Text>
            </View>
          </View>
        </View>

        {/* Bot List */}
        <View style={styles.botListContainer}>
          <Text font="bold" size={18} color="white" marginBottom={16 * scaleH}>
            Bot cho {symbol}
          </Text>

          {botsForAnalysis.length === 0 ? (
            <View style={styles.emptyBotContainer}>
              <Icon name="activity" size={48} color={COLORS.textDescription} />
              <Text
                font="bold"
                size={16}
                color="white"
                marginTop={16 * scaleH}
                center>
                Chưa có bot nào cho {symbol}
              </Text>
              <Text
                size={14}
                color={COLORS.textDescription}
                center
                marginTop={8 * scaleH}>
                Tạo bot để bắt đầu trading tự động
              </Text>
              <TouchableOpacity
                style={styles.createFirstBotButton}
                onPress={openCreateBotModal}>
                <Icon name="plus" size={20} color="white" />
                <Text
                  font="medium"
                  size={16}
                  color="white"
                  marginLeft={8 * scaleW}>
                  Tạo Bot
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            botsForAnalysis.map(bot => <BotCard key={bot.id} bot={bot} />)
          )}
        </View>
      </ScrollView>
    );
  };

  const renderStrategy = () => {
    return (
      <ScrollView
        style={styles.tabContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.strategyContainer}>
          <Text font="bold" size={18} color="white" marginBottom={16 * scaleH}>
            Cài đặt chiến lược cho {symbol}
          </Text>

          {/* Master Settings Display */}
          {masterSettings && (
            <View style={styles.settingsContainer}>
              <Text
                font="bold"
                size={16}
                color="white"
                marginBottom={12 * scaleH}>
                Cài đặt Master
              </Text>

              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  Risk per Trade
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {masterSettings.settings.riskPerTrade}%
                </Text>
              </View>

              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  Risk Reward Ratio
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {masterSettings.settings.riskRewardRatio}:1
                </Text>
              </View>

              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  Max Drawdown
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {masterSettings.settings.maxDrawdown}%
                </Text>
              </View>

              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  Leverage
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {masterSettings.settings.leverage}x
                </Text>
              </View>

              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  Timeframe chính
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {masterSettings.settings.mainTimeframe}
                </Text>
              </View>

              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  EMA Periods
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {masterSettings.settings.emaSettings?.join(', ') ||
                    '21, 50, 89, 200'}
                </Text>
              </View>

              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  RSI Period
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {masterSettings.settings.rsiPeriod}
                </Text>
              </View>

              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  ADX Period
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {masterSettings.settings.adxPeriod}
                </Text>
              </View>
            </View>
          )}

          {/* Strategy Analysis */}
          <View style={styles.settingsContainer}>
            <Text
              font="bold"
              size={16}
              color="white"
              marginBottom={12 * scaleH}>
              Phân tích chiến lược cho {symbol}
            </Text>

            <View style={styles.settingItem}>
              <Text size={14} color="white">
                Tổng số bot
              </Text>
              <Text size={12} color={COLORS.textDescription}>
                {getBotsForAnalysis().length}
              </Text>
            </View>

            <View style={styles.settingItem}>
              <Text size={14} color="white">
                Bot đang chạy
              </Text>
              <Text size={12} color={COLORS.textGreen}>
                {
                  getBotsForAnalysis().filter(bot => bot.status === 'running')
                    .length
                }
              </Text>
            </View>

            <View style={styles.settingItem}>
              <Text size={14} color="white">
                Tổng P&L
              </Text>
              <Text
                size={12}
                color={
                  getBotsForAnalysis().reduce(
                    (sum, bot) => sum + bot.stats.totalPnl,
                    0,
                  ) >= 0
                    ? COLORS.textGreen
                    : COLORS.warning
                }>
                $
                {getBotsForAnalysis()
                  .reduce((sum, bot) => sum + bot.stats.totalPnl, 0)
                  .toFixed(2)}
              </Text>
            </View>

            <View style={styles.settingItem}>
              <Text size={14} color="white">
                Win Rate trung bình
              </Text>
              <Text size={12} color={COLORS.textDescription}>
                {getBotsForAnalysis().length > 0
                  ? (
                      getBotsForAnalysis().reduce(
                        (sum, bot) => sum + bot.stats.winRate,
                        0,
                      ) / getBotsForAnalysis().length
                    ).toFixed(1)
                  : 0}
                %
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'strategy':
        return renderStrategy();
      default:
        return renderOverview();
    }
  };

  if (activeExchanges.length === 0) {
    return (
      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="formSheet">
        <LayoutContainer noBottomSafeArea>
          <View style={styles.emptyContainer}>
            <Icon name="alert-circle" size={48} color={COLORS.warning} />
            <Text
              font="bold"
              size={18}
              color="white"
              marginTop={16 * scaleH}
              center>
              Chưa kết nối Exchange
            </Text>
            <Text
              size={14}
              color={COLORS.textDescription}
              center
              marginTop={8 * scaleH}>
              Vui lòng kết nối ít nhất một exchange để sử dụng bot
            </Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text font="medium" size={16} color="white">
                Đóng
              </Text>
            </TouchableOpacity>
          </View>
        </LayoutContainer>
      </Modal>
    );
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="formSheet">
      <LayoutContainer noBottomSafeArea>
        {renderHeader()}
        {renderTabs()}
        <ScrollView
          style={styles.container}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}>
          {renderContent()}
          <View style={{height: 20 * scaleH}} />
        </ScrollView>

        <BotConfigModal
          visible={showConfigModal}
          onClose={closeConfigModal}
          botId={selectedBot?.id}
          isNewBot={configModalType === 'new'}
        />

        {/* Analytic Detail Modal */}
        <AnalyticDetailModal
          visible={showDetailModal}
          onClose={closeDetailModal}
          botId={selectedBot?.id || ''}
        />

        {/* Scan Config Modal */}
        <ScanConfigModal
          visible={showScanConfigModal}
          onClose={closeScanConfigModal}
          symbol={symbol}
        />
      </LayoutContainer>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20 * scaleW,
  },
  header: {
    padding: 20 * scaleH,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    padding: 8 * scaleH,
    marginRight: 8 * scaleW,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButton: {
    padding: 8 * scaleH,
    marginRight: 8 * scaleW,
  },
  scanConfigButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.darkColor,
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 8 * scaleH,
    borderRadius: 8 * scaleH,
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
  },

  // Analysis specific styles
  analysisStatsContainer: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 20 * scaleH,
    marginBottom: 20 * scaleH,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 8 * scaleH,
    alignItems: 'center',
    marginBottom: 12 * scaleH,
  },

  // Bot List Styles
  botListContainer: {
    marginBottom: 20 * scaleH,
  },
  botCard: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 16 * scaleH,
    marginBottom: 12 * scaleH,
  },
  botCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12 * scaleH,
  },
  botInfo: {
    flex: 1,
  },
  botActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8 * scaleH,
    marginLeft: 4 * scaleW,
  },
  botStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12 * scaleH,
  },
  statusIndicator: {
    width: 8 * scaleW,
    height: 8 * scaleW,
    borderRadius: 4 * scaleW,
    marginRight: 6 * scaleW,
  },
  botStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12 * scaleH,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  botControls: {
    flexDirection: 'row',
    gap: 8 * scaleW,
  },
  controlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 8 * scaleH,
    borderRadius: 6 * scaleH,
    flex: 1,
    justifyContent: 'center',
  },
  startButton: {
    backgroundColor: COLORS.textGreen,
  },
  pauseButton: {
    backgroundColor: COLORS.textYellow,
  },
  stopButton: {
    backgroundColor: COLORS.warning,
  },

  // Empty State
  emptyBotContainer: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 40 * scaleH,
    alignItems: 'center',
  },
  createFirstBotButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.buttonColor,
    paddingHorizontal: 20 * scaleW,
    paddingVertical: 12 * scaleH,
    borderRadius: 8 * scaleH,
    marginTop: 20 * scaleH,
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
    paddingVertical: 8 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.darkColor,
  },
  strategyContainer: {
    marginBottom: 20 * scaleH,
  },

  // Empty Container
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40 * scaleW,
  },
  closeButton: {
    backgroundColor: COLORS.buttonColor,
    paddingHorizontal: 20 * scaleW,
    paddingVertical: 12 * scaleH,
    borderRadius: 8 * scaleH,
    marginTop: 20 * scaleH,
  },
});

export default SymbolAnalysisModal;
