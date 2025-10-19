import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import LayoutContainer from '../../components/Layout/LayoutContainer';
import Text from '../../components/Text/Text';
import {Icon} from '../../components/Icon';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import {RootStackScreenProps} from '../../../@types/navigation';
import {useBotManagement, useBots} from '../../store/botManagement/hooks';
import BotLogsDisplay from '../../components/BotLogsDisplay/BotLogsDisplay';
import BotLoggingDemo from '../../components/BotLoggingDemo/BotLoggingDemo';
import TechnicalIndicatorsDisplay from '../../components/TechnicalIndicatorsDisplay';
import {useBotLogging} from '../../store/botLogs/hooks';

const BotDetailScreen = () => {
  const navigation =
    useNavigation<RootStackScreenProps<'BotDetail'>['navigation']>();
  const route = useRoute<RootStackScreenProps<'BotDetail'>['route']>();
  const {botId} = route.params;

  const {updateBotStatus, updateBotSettings, deleteBot} = useBotManagement();
  const {bots} = useBots();
  const {logAnalysis, logCalculation, logTrade, logSystem, logStrategy} =
    useBotLogging(botId);

  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'logs' | 'settings'>(
    'overview',
  );
  const [gridSubTab, setGridSubTab] = useState<
    'config' | 'priceRange' | 'levels' | 'tpSl' | 'rebalance'
  >('config');

  const bot = bots.find(b => b.id === botId);

  useEffect(() => {
    if (!bot) {
      Alert.alert('Lỗi', 'Không tìm thấy bot', [
        {text: 'OK', onPress: () => navigation.goBack()},
      ]);
      return;
    }

    // Set navigation title
    navigation.setOptions({
      title: bot.name,
    });

    // Bot logging is now handled by BotLoggingDemo component
  }, [bot, navigation]);

  const handleBotControl = useCallback(
    (action: 'start' | 'stop' | 'pause') => {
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
              updateBotStatus(
                botId,
                action === 'start'
                  ? 'running'
                  : action === 'stop'
                  ? 'stopped'
                  : 'paused',
              );
              logSystem(
                `Bot đã được ${
                  action === 'start'
                    ? 'khởi động'
                    : action === 'stop'
                    ? 'dừng'
                    : 'tạm dừng'
                }`,
              );
            },
          },
        ],
      );
    },
    [botId, updateBotStatus, logSystem],
  );

  const handleDeleteBot = useCallback(() => {
    Alert.alert(
      'Xác nhận xóa',
      'Bạn có chắc chắn muốn xóa bot này? Hành động này không thể hoàn tác.',
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            deleteBot(botId);
            navigation.goBack();
          },
        },
      ],
    );
  }, [botId, deleteBot, navigation]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    // Simulate refresh
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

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

  if (!bot) {
    return (
      <LayoutContainer>
        <View style={styles.errorContainer}>
          <Icon name="alert-circle" size={48} color={COLORS.warning} />
          <Text
            font="bold"
            size={18}
            color="white"
            marginTop={16 * scaleH}
            center>
            Không tìm thấy bot
          </Text>
        </View>
      </LayoutContainer>
    );
  }

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.botInfo}>
        <Text font="bold" size={24} color="white">
          {bot.name}
        </Text>
        <Text
          size={14}
          color={COLORS.textDescription}
          marginTop={4 * scaleH}
          marginBottom={4 * scaleH}>
          {bot.strategy} • {bot.symbol}
        </Text>
        <Text font="medium" size={14} color={getStatusColor(bot.status)}>
          {getStatusText(bot.status)}
        </Text>
      </View>
      <View style={styles.controlsContainer}>
        <View style={styles.controlsGrid}>
          {bot.status === 'stopped' && (
            <TouchableOpacity
              style={[styles.controlButton, styles.startButton]}
              onPress={() => handleBotControl('start')}>
              <Icon name="play" size={20} color="white" />
            </TouchableOpacity>
          )}

          {bot.status === 'running' && (
            <>
              <TouchableOpacity
                style={[styles.controlButton, styles.pauseButton]}
                onPress={() => handleBotControl('pause')}>
                <Icon name="pause" size={20} color="white" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.controlButton, styles.stopButton]}
                onPress={() => handleBotControl('stop')}>
                <Icon name="stop" size={20} color="white" />
              </TouchableOpacity>
            </>
          )}

          {bot.status === 'paused' && (
            <>
              <TouchableOpacity
                style={[styles.controlButton, styles.startButton]}
                onPress={() => handleBotControl('start')}>
                <Icon name="play" size={20} color="white" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.controlButton, styles.stopButton]}
                onPress={() => handleBotControl('stop')}>
                <Icon name="stop" size={20} color="white" />
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </View>
  );

  const renderTabs = () => (
    <View style={styles.tabsContainer}>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'overview' && styles.activeTab]}
        onPress={() => setActiveTab('overview')}>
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
        onPress={() => setActiveTab('logs')}>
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
        onPress={() => setActiveTab('settings')}>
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

  const renderOverview = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Stats Cards */}

      {/* Bot Info */}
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
              {bot.exchange.split('_')[0]}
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
      <TechnicalIndicatorsDisplay
        exchangeId={bot.exchange.toLowerCase().split('_')[0]}
        symbol={bot.symbol}
        bot={bot}
      />
      {/* Danger Zone */}
      <View style={styles.dangerZone}>
        <Text
          font="bold"
          size={16}
          color={COLORS.warning}
          marginBottom={12 * scaleH}>
          Vùng nguy hiểm
        </Text>

        <TouchableOpacity style={styles.dangerButton} onPress={handleDeleteBot}>
          <Icon name="trash-2" size={20} color={COLORS.warning} />
          <Text
            font="medium"
            size={14}
            color={COLORS.warning}
            marginLeft={8 * scaleW}>
            Xóa Bot
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderLogs = () => (
    <View style={styles.tabContent}>
      <BotLogsDisplay botId={botId} />
    </View>
  );

  const renderSettings = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Nếu là Grid strategy, hiển thị thành các tab con để dễ nhìn */}
      {bot.strategy === 'Grid' ? (
        <>
          <View style={styles.settingsContainer}>
            <Text
              font="bold"
              size={16}
              color="white"
              marginBottom={12 * scaleH}>
              Cài đặt Grid
            </Text>

            {/* Segmented tabs cho Grid settings */}
            <View style={styles.tabsContainer}>
              <TouchableOpacity
                style={[
                  styles.tab,
                  gridSubTab === 'config' && styles.activeTab,
                ]}
                onPress={() => setGridSubTab('config')}>
                <Icon
                  name="settings"
                  size={16}
                  color={
                    gridSubTab === 'config' ? 'white' : COLORS.textDescription
                  }
                />
                <Text
                  size={12}
                  color={
                    gridSubTab === 'config' ? 'white' : COLORS.textDescription
                  }
                  marginLeft={4 * scaleW}>
                  Cài đặt
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.tab,
                  gridSubTab === 'priceRange' && styles.activeTab,
                ]}
                onPress={() => setGridSubTab('priceRange')}>
                <Icon
                  name="pie-chart"
                  size={16}
                  color={
                    gridSubTab === 'priceRange'
                      ? 'white'
                      : COLORS.textDescription
                  }
                />
                <Text
                  size={12}
                  color={
                    gridSubTab === 'priceRange'
                      ? 'white'
                      : COLORS.textDescription
                  }
                  marginLeft={4 * scaleW}>
                  Price Range
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.tab,
                  gridSubTab === 'levels' && styles.activeTab,
                ]}
                onPress={() => setGridSubTab('levels')}>
                <Icon
                  name="bar-chart-2"
                  size={16}
                  color={
                    gridSubTab === 'levels' ? 'white' : COLORS.textDescription
                  }
                />
                <Text
                  size={12}
                  color={
                    gridSubTab === 'levels' ? 'white' : COLORS.textDescription
                  }
                  marginLeft={4 * scaleW}>
                  Sell/Buy Levels
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.tab, gridSubTab === 'tpSl' && styles.activeTab]}
                onPress={() => setGridSubTab('tpSl')}>
                <Icon
                  name="target"
                  size={16}
                  color={
                    gridSubTab === 'tpSl' ? 'white' : COLORS.textDescription
                  }
                />
                <Text
                  size={12}
                  color={
                    gridSubTab === 'tpSl' ? 'white' : COLORS.textDescription
                  }
                  marginLeft={4 * scaleW}>
                  TP/SL Levels
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.tab,
                  gridSubTab === 'rebalance' && styles.activeTab,
                ]}
                onPress={() => setGridSubTab('rebalance')}>
                <Icon
                  name="refresh-cw"
                  size={16}
                  color={
                    gridSubTab === 'rebalance'
                      ? 'white'
                      : COLORS.textDescription
                  }
                />
                <Text
                  size={12}
                  color={
                    gridSubTab === 'rebalance'
                      ? 'white'
                      : COLORS.textDescription
                  }
                  marginLeft={4 * scaleW}>
                  Rebalance
                </Text>
              </TouchableOpacity>
            </View>

            {/* Nội dung theo tab con */}
            {gridSubTab === 'config' && (
              <>
                <View style={styles.settingItem}>
                  <Text size={14} color="white">
                    Grid Spacing
                  </Text>
                  <Text size={12} color={COLORS.textDescription}>
                    {bot.settings.gridSpacing}%
                  </Text>
                </View>
                <View style={styles.settingItem}>
                  <Text size={14} color="white">
                    Grid Levels
                  </Text>
                  <Text size={12} color={COLORS.textDescription}>
                    {bot.settings.gridLevels} Levels
                  </Text>
                </View>
              </>
            )}

            {gridSubTab === 'priceRange' && (
              <>
                <View style={styles.settingItem}>
                  <Text size={14} color="white">
                    Grid Range (%)
                  </Text>
                  <Text size={12} color={COLORS.textDescription}>
                    {bot.settings.gridRangePercent || 0}%
                  </Text>
                </View>
                <View style={styles.settingItem}>
                  <Text size={14} color="white">
                    SL Distance (%)
                  </Text>
                  <Text size={12} color={COLORS.textDescription}>
                    {bot.settings.gridSLDistancePercent || 0}%
                  </Text>
                </View>
                <View style={styles.settingItem}>
                  <Text size={14} color="white">
                    Chế độ thiết lập
                  </Text>
                  <Text size={12} color={COLORS.textDescription}>
                    {bot.settings.gridPriceRangeMode === 'fixed'
                      ? 'Giá cố định'
                      : 'Phần trăm'}
                  </Text>
                </View>
                {bot.settings.gridPriceRangeMode === 'fixed' ? (
                  <>
                    <View style={styles.settingItem}>
                      <Text size={14} color="white">
                        Giá tối thiểu
                      </Text>
                      <Text size={12} color={COLORS.textDescription}>
                        {bot.settings.gridMinPrice}
                      </Text>
                    </View>
                    <View style={styles.settingItem}>
                      <Text size={14} color="white">
                        Giá tối đa
                      </Text>
                      <Text size={12} color={COLORS.textDescription}>
                        {bot.settings.gridMaxPrice}
                      </Text>
                    </View>
                  </>
                ) : (
                  <>
                    <View style={styles.settingItem}>
                      <Text size={14} color="white">
                        Min (%) dưới giá hiện tại
                      </Text>
                      <Text size={12} color={COLORS.textDescription}>
                        {bot.settings.gridMinPricePercent || 0}%
                      </Text>
                    </View>
                    <View style={styles.settingItem}>
                      <Text size={14} color="white">
                        Max (%) trên giá hiện tại
                      </Text>
                      <Text size={12} color={COLORS.textDescription}>
                        {bot.settings.gridMaxPricePercent || 0}%
                      </Text>
                    </View>
                  </>
                )}
              </>
            )}

            {gridSubTab === 'levels' && (
              <>
                {/* Danh sách Sell / Buy rút gọn theo gridLevels */}
                <View style={styles.settingItem}>
                  <Text size={14} color="white">
                    Số mức Sell/Buy
                  </Text>
                  <Text size={12} color={COLORS.textDescription}>
                    {bot.settings.gridLevels}
                  </Text>
                </View>
                <View style={styles.settingItem}>
                  <Text size={14} color={COLORS.textDescription}>
                    Danh sách chi tiết mức giá sẽ hiển thị khi bot đang chạy.
                  </Text>
                </View>
              </>
            )}

            {gridSubTab === 'tpSl' && (
              <>
                <View style={styles.settingItem}>
                  <Text size={14} color="white">
                    TP Mode
                  </Text>
                  <Text size={12} color={COLORS.textDescription}>
                    {(bot.settings as any).gridTPMode || 'percentage'}
                  </Text>
                </View>
                <View style={styles.settingItem}>
                  <Text size={14} color="white">
                    TP Percentage
                  </Text>
                  <Text size={12} color={COLORS.textDescription}>
                    {(bot.settings as any).gridTPPercentage ?? 0}%
                  </Text>
                </View>
                <View style={styles.settingItem}>
                  <Text size={14} color="white">
                    SL Mode
                  </Text>
                  <Text size={12} color={COLORS.textDescription}>
                    {(bot.settings as any).gridSLMode || 'percentage'}
                  </Text>
                </View>
                <View style={styles.settingItem}>
                  <Text size={14} color="white">
                    SL Percentage
                  </Text>
                  <Text size={12} color={COLORS.textDescription}>
                    {(bot.settings as any).gridSLPercentage ?? 0}%
                  </Text>
                </View>
              </>
            )}

            {gridSubTab === 'rebalance' && (
              <>
                <View style={styles.settingItem}>
                  <Text size={14} color="white">
                    Grid Rebalance Percent
                  </Text>
                  <Text size={12} color={COLORS.textDescription}>
                    {bot.settings.gridRebalancePercent}%
                  </Text>
                </View>
              </>
            )}
          </View>
        </>
      ) : (
        // Mặc định: hiển thị cài đặt chung cho các strategy khác
        <View style={styles.settingsContainer}>
          <Text font="bold" size={16} color="white" marginBottom={12 * scaleH}>
            Cài đặt Bot
          </Text>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Risk per Trade
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.settings.riskPerTrade}%
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Risk Reward Ratio
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.settings.riskRewardRatio}:1
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Max Drawdown
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.settings.maxDrawdown}%
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Leverage
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.settings.leverage}x
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text size={14} color="white">
              Main Timeframe
            </Text>
            <Text size={12} color={COLORS.textDescription}>
              {bot.settings.mainTimeframe}
            </Text>
          </View>
        </View>
      )}
    </ScrollView>
  );

  return (
    <LayoutContainer>
      {renderHeader()}
      {renderTabs()}

      {/* Technical Indicators - Always visible outside tabs */}

      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'logs' && renderLogs()}
        {activeTab === 'settings' && renderSettings()}
        <View style={{height: 20 * scaleH}} />
      </ScrollView>

      {/* Bot Logging Demo - runs in background */}
      {bot && <BotLoggingDemo bot={bot} isRunning={bot.status === 'running'} />}
    </LayoutContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20 * scaleW,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40 * scaleW,
  },
  header: {
    padding: 20 * scaleH,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  botInfo: {
    flex: 1,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIndicator: {
    width: 8 * scaleW,
    height: 8 * scaleW,
    borderRadius: 4 * scaleW,
    marginRight: 6 * scaleW,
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
  },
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
    padding: 12 * scaleH,
    alignItems: 'center',
    marginBottom: 12 * scaleH,
  },
  controlsContainer: {
    padding: 8 * scaleH,
  },
  controlsGrid: {
    flexDirection: 'row',
    gap: 12 * scaleW,
  },
  controlButton: {
    minWidth: 50 * scaleW,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12 * scaleH,
    borderRadius: 8 * scaleH,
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
  dangerZone: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 20 * scaleH,
    marginBottom: 20 * scaleH,
    borderLeftWidth: 4 * scaleW,
    borderLeftColor: COLORS.warning,
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12 * scaleH,
    paddingHorizontal: 16 * scaleW,
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
  },
  settingsContainer: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 20 * scaleH,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputPlaceHolder,
  },
});

export default BotDetailScreen;
