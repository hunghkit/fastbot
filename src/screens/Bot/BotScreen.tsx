import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import {useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import LayoutContainer from '../../components/Layout/LayoutContainer';
import Text from '../../components/Text/Text';
import {Icon} from '../../components/Icon';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import {useBotSettings} from '../../store/botSettings/hooks';
import {useMultiExchangeData} from '../../hooks/useMultiExchangeData';
import {selectActiveExchanges} from '../../store/exchange/selectors';
import {RootStackScreenProps} from '../../../@types/navigation';
import {
  useBotManagement,
  useBots,
  useBotStats,
  useMasterSettings,
  useBotManagementLoading,
} from '../../store/botManagement/hooks';
import {Bot, BotSettings} from '../../store/botManagement';
import BotConfigModal from '../../components/BotConfigModal/BotConfigModal';
import BotDetailModal from '../../components/BotDetailModal';

const BotScreen = () => {
  const navigation =
    useNavigation<RootStackScreenProps<'MainTabs'>['navigation']>();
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
  const isLoading = useBotManagementLoading();

  const [refreshing, setRefreshing] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedBot, setSelectedBot] = useState<Bot | null>(null);
  const [configModalType, setConfigModalType] = useState<'new' | 'edit'>('new');

  // Initialize master settings from botSettings
  useEffect(() => {
    if (!hasMasterSettings && botSettings) {
      const masterBotSettings = {
        id: 'master',
        name: 'Master Bot Settings',
        settings: {
          riskRewardRatio: botSettings.riskRewardRatio,
          riskPerTrade: botSettings.riskPerTrade,
          maxDrawdown: botSettings.maxDrawdown,
          maxOrdersPerDay: botSettings.maxOrdersPerDay,
          trailingStop: botSettings.trailingStop,
          trailingStepPercent: botSettings.trailingStepPercent,
          breakEven: botSettings.breakEven,
          breakEvenTriggerRR: botSettings.breakEvenTriggerRR,
          volumeMode: botSettings.volumeMode,
          fixedVolume: botSettings.fixedVolume,
          percentAllocation: botSettings.percentAllocation,
          leverage: botSettings.leverage,
          orderType: botSettings.orderType,
          takeProfitCount: botSettings.takeProfitCount,
          takeProfitLevels: botSettings.takeProfitLevels,
          mainTimeframe: botSettings.mainTimeframe,
          emaSettings: botSettings.emaSettings,
          rsiPeriod: botSettings.rsiPeriod,
          rsiOverbought: botSettings.rsiOverbought,
          rsiOversold: botSettings.rsiOversold,
          adxPeriod: botSettings.adxPeriod,
          adxThreshold: botSettings.adxThreshold,
          volumeBreakout: botSettings.volumeBreakout,
          avoidSideway: botSettings.avoidSideway,
          multiTimeframe: botSettings.multiTimeframe,
          tradingMode: botSettings.tradingMode,
          whitelist: botSettings.whitelist,
          blacklist: botSettings.blacklist,
          maxConcurrentPositions: botSettings.maxConcurrentPositions,
          telegramAlerts: botSettings.telegramAlerts,
          botToken: botSettings.botToken,
          chatId: botSettings.chatId,
          discordAlerts: botSettings.discordAlerts,
          discordWebhook: botSettings.discordWebhook,
          saveTrades: botSettings.saveTrades,
          saveBacktest: botSettings.saveBacktest,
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

  const openBotDetailModal = useCallback((bot: Bot) => {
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
      onPress={() => openBotDetailModal(bot)}>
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
        <Text font="bold" size={24} color="white">
          Trading Bots ({botCount})
        </Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.addButton}
            onPress={openCreateBotModal}>
            <Icon name="plus" size={30} color={COLORS.textDescription} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderBotList = () => (
    <View style={styles.botListContainer}>
      <Text font="bold" size={18} color="white" marginBottom={16 * scaleH}>
        Danh sách Bot
      </Text>

      {!hasBots ? (
        <View style={styles.emptyBotContainer}>
          <Icon name="activity" size={48} color={COLORS.textDescription} />
          <Text
            font="bold"
            size={16}
            color="white"
            marginTop={16 * scaleH}
            center>
            Chưa có bot nào
          </Text>
          <Text
            size={14}
            color={COLORS.textDescription}
            center
            marginTop={8 * scaleH}>
            Tạo bot đầu tiên để bắt đầu trading tự động
          </Text>
          <TouchableOpacity
            style={styles.createFirstBotButton}
            onPress={openCreateBotModal}>
            <Icon name="plus" size={20} color="white" />
            <Text font="medium" size={16} color="white" marginLeft={8 * scaleW}>
              Tạo Bot đầu tiên
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        bots.map(bot => <BotCard key={bot.id} bot={bot} />)
      )}
    </View>
  );

  const renderBotStats = () => (
    <View style={styles.statsContainer}>
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text
            font="bold"
            size={20}
            color={stats.totalPnl >= 0 ? COLORS.textGreen : COLORS.warning}>
            ${stats.totalPnl.toFixed(2)}
          </Text>
          <Text size={12} color={COLORS.textDescription}>
            Tổng P&L
          </Text>
        </View>

        <View style={styles.statCard}>
          <Text font="bold" size={20} color="white">
            {stats.totalBots}
          </Text>
          <Text size={12} color={COLORS.textDescription}>
            Tổng Bot
          </Text>
        </View>

        <View style={styles.statCard}>
          <Text font="bold" size={20} color={COLORS.textGreen}>
            {stats.runningBots}
          </Text>
          <Text size={12} color={COLORS.textDescription}>
            Đang chạy
          </Text>
        </View>

        <View style={styles.statCard}>
          <Text
            font="bold"
            size={20}
            color={
              stats.totalDailyPnl >= 0 ? COLORS.textGreen : COLORS.warning
            }>
            ${stats.totalDailyPnl.toFixed(2)}
          </Text>
          <Text size={12} color={COLORS.textDescription}>
            P&L hôm nay
          </Text>
        </View>
      </View>
    </View>
  );

  if (activeExchanges.length === 0) {
    return (
      <LayoutContainer>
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
        </View>
      </LayoutContainer>
    );
  }

  return (
    <LayoutContainer>
      {renderHeader()}
      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}>
        {renderBotStats()}
        {renderBotList()}
        <View style={{height: 20 * scaleH}} />
      </ScrollView>

      <BotConfigModal
        visible={showConfigModal}
        onClose={closeConfigModal}
        botId={selectedBot?.id}
        isNewBot={configModalType === 'new'}
      />

      {/* Bot Detail Modal */}
      <BotDetailModal
        visible={showDetailModal}
        onClose={closeDetailModal}
        botId={selectedBot?.id || ''}
      />
    </LayoutContainer>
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButton: {
    padding: 8 * scaleH,
    marginRight: 8 * scaleW,
  },
  settingsButton: {
    padding: 8 * scaleH,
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

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.darkerColor,
    borderTopLeftRadius: 20 * scaleH,
    borderTopRightRadius: 20 * scaleH,
    paddingTop: 20 * scaleH,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20 * scaleW,
    paddingBottom: 20 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputPlaceHolder,
  },
  closeButton: {
    padding: 8 * scaleH,
  },
  modalBody: {
    paddingHorizontal: 20 * scaleW,
    paddingVertical: 20 * scaleH,
    maxHeight: 400 * scaleH,
  },
  textInput: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 12 * scaleH,
    color: COLORS.text,
    fontSize: 16 * scaleH,
  },
  modalActions: {
    flexDirection: 'row',
    paddingHorizontal: 20 * scaleW,
    paddingBottom: 20 * scaleH,
    gap: 12 * scaleW,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: COLORS.darkColor,
    paddingVertical: 12 * scaleH,
    borderRadius: 8 * scaleH,
    alignItems: 'center',
  },
  createButton: {
    flex: 1,
    backgroundColor: COLORS.buttonColor,
    paddingVertical: 12 * scaleH,
    borderRadius: 8 * scaleH,
    alignItems: 'center',
  },
  fullConfigButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.darkColor,
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 12 * scaleH,
    borderRadius: 8 * scaleH,
    marginTop: 16 * scaleH,
  },

  // Master Settings Styles
  masterSettingsContainer: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 16 * scaleH,
    marginBottom: 20 * scaleH,
    borderLeftWidth: 4 * scaleW,
    borderLeftColor: COLORS.buttonColor,
  },
  masterSettingsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  configureMasterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.darkColor,
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 8 * scaleH,
    borderRadius: 6 * scaleH,
    marginTop: 12 * scaleH,
  },

  // Stats Styles
  statsContainer: {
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

  // Existing styles
  settingsContainer: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 20 * scaleH,
    marginBottom: 20 * scaleH,
  },
  dataContainer: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 20 * scaleH,
    marginBottom: 20 * scaleH,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40 * scaleW,
  },
});

export default BotScreen;
