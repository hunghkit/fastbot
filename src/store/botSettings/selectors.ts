import {createSelector} from 'reselect';
import {RootState} from '../index';

// Base selectors
export const selectBotSettings = (state: RootState) => state.botSettings;

// Risk Management selectors
export const selectRiskRewardRatio = createSelector(
  [selectBotSettings],
  botSettings => botSettings.riskRewardRatio,
);

export const selectRiskPerTrade = createSelector(
  [selectBotSettings],
  botSettings => botSettings.riskPerTrade,
);

export const selectMaxDrawdown = createSelector(
  [selectBotSettings],
  botSettings => botSettings.maxDrawdown,
);

export const selectMaxOrdersPerDay = createSelector(
  [selectBotSettings],
  botSettings => botSettings.maxOrdersPerDay,
);

export const selectTrailingStop = createSelector(
  [selectBotSettings],
  botSettings => botSettings.trailingStop,
);

export const selectTrailingStepPercent = createSelector(
  [selectBotSettings],
  botSettings => botSettings.trailingStepPercent,
);

export const selectBreakEven = createSelector(
  [selectBotSettings],
  botSettings => botSettings.breakEven,
);

export const selectBreakEvenTriggerRR = createSelector(
  [selectBotSettings],
  botSettings => botSettings.breakEvenTriggerRR,
);

// Order Settings selectors
export const selectVolumeMode = createSelector(
  [selectBotSettings],
  botSettings => botSettings.volumeMode,
);

export const selectFixedVolume = createSelector(
  [selectBotSettings],
  botSettings => botSettings.fixedVolume,
);

export const selectPercentAllocation = createSelector(
  [selectBotSettings],
  botSettings => botSettings.percentAllocation,
);

export const selectLeverage = createSelector(
  [selectBotSettings],
  botSettings => botSettings.leverage,
);

export const selectOrderType = createSelector(
  [selectBotSettings],
  botSettings => botSettings.orderType,
);

export const selectTakeProfitCount = createSelector(
  [selectBotSettings],
  botSettings => botSettings.takeProfitCount,
);

export const selectTakeProfitLevels = createSelector(
  [selectBotSettings],
  botSettings => botSettings.takeProfitLevels,
);

// Strategy Settings selectors
export const selectMainTimeframe = createSelector(
  [selectBotSettings],
  botSettings => botSettings.mainTimeframe,
);

export const selectEmaSettings = createSelector(
  [selectBotSettings],
  botSettings => botSettings.emaSettings,
);

export const selectRsiPeriod = createSelector(
  [selectBotSettings],
  botSettings => botSettings.rsiPeriod,
);

export const selectRsiOverbought = createSelector(
  [selectBotSettings],
  botSettings => botSettings.rsiOverbought,
);

export const selectRsiOversold = createSelector(
  [selectBotSettings],
  botSettings => botSettings.rsiOversold,
);

export const selectAdxPeriod = createSelector(
  [selectBotSettings],
  botSettings => botSettings.adxPeriod,
);

export const selectAdxThreshold = createSelector(
  [selectBotSettings],
  botSettings => botSettings.adxThreshold,
);

export const selectVolumeBreakout = createSelector(
  [selectBotSettings],
  botSettings => botSettings.volumeBreakout,
);

export const selectAvoidSideway = createSelector(
  [selectBotSettings],
  botSettings => botSettings.avoidSideway,
);

export const selectMultiTimeframe = createSelector(
  [selectBotSettings],
  botSettings => botSettings.multiTimeframe,
);

export const selectTradingMode = createSelector(
  [selectBotSettings],
  botSettings => botSettings.tradingMode,
);

// Trading Pairs selectors
export const selectWhitelist = createSelector(
  [selectBotSettings],
  botSettings => botSettings.whitelist,
);

export const selectBlacklist = createSelector(
  [selectBotSettings],
  botSettings => botSettings.blacklist,
);

export const selectMaxConcurrentPositions = createSelector(
  [selectBotSettings],
  botSettings => botSettings.maxConcurrentPositions,
);

// Alerts & Monitoring selectors
export const selectTelegramAlerts = createSelector(
  [selectBotSettings],
  botSettings => botSettings.telegramAlerts,
);

export const selectBotToken = createSelector(
  [selectBotSettings],
  botSettings => botSettings.botToken,
);

export const selectChatId = createSelector(
  [selectBotSettings],
  botSettings => botSettings.chatId,
);

export const selectDiscordAlerts = createSelector(
  [selectBotSettings],
  botSettings => botSettings.discordAlerts,
);

export const selectDiscordWebhook = createSelector(
  [selectBotSettings],
  botSettings => botSettings.discordWebhook,
);

export const selectSaveTrades = createSelector(
  [selectBotSettings],
  botSettings => botSettings.saveTrades,
);

export const selectSaveBacktest = createSelector(
  [selectBotSettings],
  botSettings => botSettings.saveBacktest,
);

// UI State selectors
export const selectActiveTab = createSelector(
  [selectBotSettings],
  botSettings => botSettings.activeTab,
);

export const selectExpandedSections = createSelector(
  [selectBotSettings],
  botSettings => botSettings.expandedSections,
);

// Computed selectors
export const selectRiskManagementSettings = createSelector(
  [
    selectRiskRewardRatio,
    selectRiskPerTrade,
    selectMaxDrawdown,
    selectMaxOrdersPerDay,
    selectTrailingStop,
    selectTrailingStepPercent,
    selectBreakEven,
    selectBreakEvenTriggerRR,
  ],
  (
    riskRewardRatio,
    riskPerTrade,
    maxDrawdown,
    maxOrdersPerDay,
    trailingStop,
    trailingStepPercent,
    breakEven,
    breakEvenTriggerRR,
  ) => ({
    riskRewardRatio,
    riskPerTrade,
    maxDrawdown,
    maxOrdersPerDay,
    trailingStop,
    trailingStepPercent,
    breakEven,
    breakEvenTriggerRR,
  }),
);

export const selectOrderSettings = createSelector(
  [
    selectVolumeMode,
    selectFixedVolume,
    selectPercentAllocation,
    selectLeverage,
    selectOrderType,
    selectTakeProfitCount,
    selectTakeProfitLevels,
  ],
  (
    volumeMode,
    fixedVolume,
    percentAllocation,
    leverage,
    orderType,
    takeProfitCount,
    takeProfitLevels,
  ) => ({
    volumeMode,
    fixedVolume,
    percentAllocation,
    leverage,
    orderType,
    takeProfitCount,
    takeProfitLevels,
  }),
);

export const selectStrategySettings = createSelector(
  [
    selectMainTimeframe,
    selectEmaSettings,
    selectRsiPeriod,
    selectRsiOverbought,
    selectRsiOversold,
    selectAdxPeriod,
    selectAdxThreshold,
    selectVolumeBreakout,
    selectAvoidSideway,
    selectMultiTimeframe,
    selectTradingMode,
  ],
  (
    mainTimeframe,
    emaSettings,
    rsiPeriod,
    rsiOverbought,
    rsiOversold,
    adxPeriod,
    adxThreshold,
    volumeBreakout,
    avoidSideway,
    multiTimeframe,
    tradingMode,
  ) => ({
    mainTimeframe,
    emaSettings,
    rsiPeriod,
    rsiOverbought,
    rsiOversold,
    adxPeriod,
    adxThreshold,
    volumeBreakout,
    avoidSideway,
    multiTimeframe,
    tradingMode,
  }),
);

export const selectTradingPairsSettings = createSelector(
  [selectWhitelist, selectBlacklist, selectMaxConcurrentPositions],
  (whitelist, blacklist, maxConcurrentPositions) => ({
    whitelist,
    blacklist,
    maxConcurrentPositions,
  }),
);

export const selectAlertsSettings = createSelector(
  [
    selectTelegramAlerts,
    selectBotToken,
    selectChatId,
    selectDiscordAlerts,
    selectDiscordWebhook,
    selectSaveTrades,
    selectSaveBacktest,
  ],
  (
    telegramAlerts,
    botToken,
    chatId,
    discordAlerts,
    discordWebhook,
    saveTrades,
    saveBacktest,
  ) => ({
    telegramAlerts,
    botToken,
    chatId,
    discordAlerts,
    discordWebhook,
    saveTrades,
    saveBacktest,
  }),
);
