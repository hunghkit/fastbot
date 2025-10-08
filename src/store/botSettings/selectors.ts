import {createSelector} from 'reselect';
import {RootState} from '../index';

// Basic selector for the entire botSettings state
export const selectBotSettingsState = (state: RootState) => state.botSettings;

// Alias for the entire botSettings state
export const selectBotSettings = selectBotSettingsState;

// Risk Management selectors
export const selectRiskManagement = createSelector(
  [selectBotSettingsState],
  botSettings => ({
    takeProfitCount: botSettings.takeProfitCount,
    maxPositionSize: botSettings.fixedVolume, // Use fixedVolume as max position size
    maxDailyLoss: botSettings.maxDrawdown, // Use maxDrawdown as max daily loss
    stopLossPercentage: botSettings.riskPerTrade, // Use riskPerTrade as stop loss percentage
    takeProfitPercentage: botSettings.riskRewardRatio, // Use riskRewardRatio as take profit percentage
  }),
);

// Order Settings selectors
export const selectOrderSettings = createSelector(
  [selectBotSettingsState],
  botSettings => ({
    orderType: botSettings.orderType.toLowerCase() as
      | 'market'
      | 'limit'
      | 'stop',
    orderSize: botSettings.fixedVolume, // Use fixedVolume as order size
    leverage: botSettings.leverage,
  }),
);

// Strategy Settings selectors
export const selectStrategySettings = createSelector(
  [selectBotSettingsState],
  botSettings => ({
    strategy: botSettings.tradingMode.toLowerCase() as
      | 'manual'
      | 'dca'
      | 'grid'
      | 'martingale',
    enableAutoTrading: botSettings.tradingMode !== 'Manual', // Auto trading if not manual
    enableNotifications:
      botSettings.telegramAlerts || botSettings.discordAlerts, // Enable if any alerts are on
  }),
);

// Trading Pairs selectors
export const selectTradingPairsSettings = createSelector(
  [selectBotSettingsState],
  botSettings => ({
    whitelist: botSettings.whitelist,
    blacklist: botSettings.blacklist,
    maxConcurrentPositions: botSettings.maxConcurrentPositions,
  }),
);

// Alerts Settings selectors
export const selectAlertsSettings = createSelector(
  [selectBotSettingsState],
  botSettings => ({
    telegramAlerts: botSettings.telegramAlerts,
    botToken: botSettings.botToken,
    chatId: botSettings.chatId,
    discordAlerts: botSettings.discordAlerts,
    discordWebhook: botSettings.discordWebhook,
    saveTrades: botSettings.saveTrades,
    saveBacktest: botSettings.saveBacktest,
  }),
);

// UI State selectors
export const selectActiveTab = createSelector(
  [selectBotSettingsState],
  botSettings => botSettings.activeTab,
);

export const selectExpandedSections = createSelector(
  [selectBotSettingsState],
  botSettings => botSettings.expandedSections,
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
