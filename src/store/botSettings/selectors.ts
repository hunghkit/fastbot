import {createSelector} from 'reselect';
import {RootState} from '../index';

// Basic selector for the entire botSettings state
export const selectBotSettingsState = (state: RootState) => state.botSettings;

// Alias for the entire botSettings state
export const selectBotSettings = selectBotSettingsState;

// Exchange Settings selectors
export const selectExchangeSettings = createSelector(
  [selectBotSettingsState],
  botSettings => ({
    exchange: botSettings?.exchange || 'bitget',
  }),
);

// Risk Management selectors
export const selectRiskManagement = createSelector(
  [selectBotSettingsState],
  botSettings => {
    console.log('selectRiskManagement:', botSettings.takeProfitPercentage);
    return {
      riskRewardRatio: botSettings?.riskRewardRatio || 2.0,
      riskPerTrade: botSettings?.riskPerTrade || 2,
      maxDrawdown: botSettings?.maxDrawdown || 15,
      maxOrdersPerDay: botSettings?.maxOrdersPerDay || 10,
      trailingStop: botSettings?.trailingStop || false,
      trailingStepPercent: botSettings?.trailingStepPercent || 0.5,
      breakEven: botSettings?.breakEven || false,
      breakEvenTriggerRR: botSettings?.breakEvenTriggerRR || 1.5,
      takeProfitCount: botSettings?.takeProfitCount || 4,
      maxPositionSize: botSettings?.fixedVolume || 100,
      maxDailyLoss: botSettings?.maxDrawdown || 15,
      stopLossPercentage: botSettings?.riskPerTrade || 2,
      takeProfitPercentage: botSettings?.takeProfitPercentage || 2.0,
    };
  },
);

// Order Settings selectors
export const selectOrderSettings = createSelector(
  [selectBotSettingsState],
  botSettings => ({
    volumeMode: botSettings?.volumeMode || '% Balance',
    fixedVolume: botSettings?.fixedVolume || 100,
    percentAllocation: botSettings?.percentAllocation || 5,
    leverage: botSettings?.leverage || 10,
    orderType: (botSettings?.orderType || 'Market').toLowerCase() as
      | 'market'
      | 'limit'
      | 'stop',
    takeProfitCount: botSettings?.takeProfitCount || 4,
    takeProfitLevels: botSettings?.takeProfitLevels || [],
    takeProfitPercentage: botSettings?.takeProfitPercentage || 3,
    orderSize: botSettings?.fixedVolume || 10,
  }),
);

// Strategy Settings selectors
export const selectStrategySettings = createSelector(
  [selectBotSettingsState],
  botSettings => ({
    strategyType: botSettings?.strategyType || 'Trend',
    mainTimeframe: botSettings?.mainTimeframe || '1h',
    emaSettings: botSettings?.emaSettings || [21, 50, 89, 200],
    rsiPeriod: botSettings?.rsiPeriod || 14,
    rsiOverbought: botSettings?.rsiOverbought || 70,
    rsiOversold: botSettings?.rsiOversold || 30,
    adxPeriod: botSettings?.adxPeriod || 14,
    adxThreshold: botSettings?.adxThreshold || 25,
    volumeBreakout: botSettings?.volumeBreakout || true,
    avoidSideway: botSettings?.avoidSideway || true,
    multiTimeframe: botSettings?.multiTimeframe || false,
    tradingMode: botSettings?.tradingMode || 'Swing',
    supplyLevels: botSettings?.supplyLevels || [],
    demandLevels: botSettings?.demandLevels || [],
    supplyStrength: botSettings?.supplyStrength || 50,
    demandStrength: botSettings?.demandStrength || 50,
    stopLossMode: botSettings?.stopLossMode || 'risk',
    stopLossPrice: botSettings?.stopLossPrice || 0,
    stopLossCandles: botSettings?.stopLossCandles || 20,
    stopLossSupplyDemandEnabled:
      botSettings?.stopLossSupplyDemandEnabled || false,
    dcaLevels: botSettings?.dcaLevels || 5,
    dcaStepPercent: botSettings?.dcaStepPercent || 2.0,
    dcaMaxLevels: botSettings?.dcaMaxLevels || 10,
    dcaEnabled: botSettings?.dcaEnabled || false,
    dcaMode: botSettings?.dcaMode || 'percentage',
    dcaPrice: botSettings?.dcaPrice || 0,
    dcaPercentage: botSettings?.dcaPercentage || 5,
    gridSpacing: botSettings?.gridSpacing || 1.0,
    gridLevels: botSettings?.gridLevels || 10,
    gridRebalancePercent: botSettings?.gridRebalancePercent || 5.0,
    gridRangePercent: botSettings?.gridRangePercent || 3.0,
    gridSLDistancePercent: botSettings?.gridSLDistancePercent || 2.0,
    gridTPMode: botSettings?.gridTPMode || 'percentage',
    gridTPPercentage: botSettings?.gridTPPercentage || 2.0,
    gridTPFixedPrice: botSettings?.gridTPFixedPrice || 0,
    gridTPSupplyDemandEnabled: botSettings?.gridTPSupplyDemandEnabled || false,
    gridSLMode: botSettings?.gridSLMode || 'percentage',
    gridSLPercentage: botSettings?.gridSLPercentage || 1.0,
    gridSLFixedPrice: botSettings?.gridSLFixedPrice || 0,
    gridSLSupplyDemandEnabled: botSettings?.gridSLSupplyDemandEnabled || false,
    strategy: (botSettings?.tradingMode || 'Swing').toLowerCase() as
      | 'manual'
      | 'dca'
      | 'grid'
      | 'martingale',
    enableAutoTrading: (botSettings?.tradingMode || 'Swing') !== 'Manual',
    enableNotifications:
      botSettings?.telegramAlerts ||
      false ||
      botSettings?.discordAlerts ||
      false,
  }),
);

// Trading Pairs selectors
export const selectTradingPairsSettings = createSelector(
  [selectBotSettingsState],
  botSettings => ({
    whitelist: botSettings?.whitelist || ['BTCUSDT', 'ETHUSDT', 'ADAUSDT'],
    blacklist: botSettings?.blacklist || ['DOGEUSDT'],
    maxConcurrentPositions: botSettings?.maxConcurrentPositions || 5,
  }),
);

// Alerts Settings selectors
export const selectAlertsSettings = createSelector(
  [selectBotSettingsState],
  botSettings => ({
    telegramAlerts: botSettings?.telegramAlerts || false,
    botToken: botSettings?.botToken || '',
    chatId: botSettings?.chatId || '',
    discordAlerts: botSettings?.discordAlerts || false,
    discordWebhook: botSettings?.discordWebhook || '',
    saveTrades: botSettings?.saveTrades || true,
    saveBacktest: botSettings?.saveBacktest || true,
  }),
);

// UI State selectors
export const selectActiveTab = createSelector(
  [selectBotSettingsState],
  botSettings => botSettings?.activeTab || 'exchange',
);

export const selectExpandedSections = createSelector(
  [selectBotSettingsState],
  botSettings =>
    botSettings?.expandedSections || {
      risk: false,
      order: false,
      strategy: false,
      pairs: false,
      alerts: false,
    },
);

// Combined settings selector for symbol settings
export const selectBotSettingsForSymbol = createSelector(
  [selectRiskManagement, selectOrderSettings, selectStrategySettings],
  (riskSettings, orderSettings, strategySettings) => ({
    // Risk Management
    maxPositionSize: riskSettings.maxPositionSize,
    maxDailyLoss: riskSettings.maxDailyLoss,
    stopLossPercentage: riskSettings.stopLossPercentage,
    takeProfitPercentage: riskSettings.takeProfitPercentage,
    takeProfitCount: riskSettings.takeProfitCount,

    // Order Settings
    orderType: orderSettings.orderType,
    orderSize: orderSettings.orderSize,
    leverage: orderSettings.leverage,

    // Strategy Settings
    strategy: strategySettings.strategy,
    enableAutoTrading: strategySettings.enableAutoTrading,
    enableNotifications: strategySettings.enableNotifications,
  }),
);
