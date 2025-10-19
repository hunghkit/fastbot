import {useCallback} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {
  // Exchange Settings Actions
  setExchange,

  // Risk Management Actions
  setRiskRewardRatio,
  setRiskPerTrade,
  setMaxDrawdown,
  setMaxOrdersPerDay,
  setTrailingStop,
  setTrailingStepPercent,
  setBreakEven,
  setBreakEvenTriggerRR,

  // Order Settings Actions
  setVolumeMode,
  setFixedVolume,
  setPercentAllocation,
  setLeverage,
  setOrderType,
  setTakeProfitCount,
  setTakeProfitLevels,
  setTakeProfitPercentage,

  // Strategy Settings Actions
  setStrategyType,
  setMainTimeframe,
  setEmaSettings,
  setRsiPeriod,
  setRsiOverbought,
  setRsiOversold,
  setAdxPeriod,
  setAdxThreshold,
  setVolumeBreakout,
  setAvoidSideway,
  setMultiTimeframe,
  setTradingMode,

  // Supply & Demand Actions
  setSupplyLevels,
  setDemandLevels,
  setSupplyStrength,
  setDemandStrength,

  // DCA Strategy Actions
  setDcaLevels,
  setDcaStepPercent,
  setDcaMaxLevels,

  // Grid Strategy Actions
  setGridSpacing,
  setGridLevels,
  setGridRebalancePercent,

  // Trading Pairs Actions
  setWhitelist,
  setBlacklist,
  setMaxConcurrentPositions,

  // Alerts & Monitoring Actions
  setTelegramAlerts,
  setBotToken,
  setChatId,
  setDiscordAlerts,
  setDiscordWebhook,
  setSaveTrades,
  setSaveBacktest,

  // UI State Actions
  setActiveTab,
  setExpandedSections,
  toggleSection,

  // Bulk Actions
  updateBotSettings,
  resetBotSettings,
} from './index';
import {
  selectBotSettings,
  selectExchangeSettings,
  selectRiskManagement,
  selectOrderSettings,
  selectStrategySettings,
  selectBotSettingsForSymbol,
  selectTradingPairsSettings,
  selectAlertsSettings,
  selectActiveTab,
  selectExpandedSections,
} from './selectors';

// Main BotSettings Hook
export const useBotSettings = () => {
  const dispatch = useDispatch();
  const botSettings = useSelector(selectBotSettings);

  const updateSettings = useCallback(
    (settings: Partial<typeof botSettings>) => {
      dispatch(updateBotSettings(settings));
    },
    [dispatch],
  );

  const resetSettings = useCallback(() => {
    dispatch(resetBotSettings());
  }, [dispatch]);

  return {
    botSettings,
    updateSettings,
    resetSettings,
  };
};

// BotSettings for Symbol Hook (used by SymbolSettings)
export const useBotSettingsForSymbol = () => {
  const botSettingsForSymbol = useSelector(selectBotSettingsForSymbol);

  return {
    botSettingsForSymbol,
  };
};

// Exchange Settings Hook
export const useExchangeSettings = () => {
  const dispatch = useDispatch();
  const exchangeSettings = useSelector(selectExchangeSettings);

  const actions = {
    setExchange: useCallback(
      (value: string) => dispatch(setExchange(value)),
      [dispatch],
    ),
  };

  return {
    ...exchangeSettings,
    ...actions,
  };
};

// Risk Management Hook
export const useRiskManagement = () => {
  const dispatch = useDispatch();
  const riskSettings = useSelector(selectRiskManagement);

  const actions = {
    setRiskRewardRatio: useCallback(
      (value: number) => dispatch(setRiskRewardRatio(value)),
      [dispatch],
    ),
    setRiskPerTrade: useCallback(
      (value: number) => dispatch(setRiskPerTrade(value)),
      [dispatch],
    ),
    setMaxDrawdown: useCallback(
      (value: number) => dispatch(setMaxDrawdown(value)),
      [dispatch],
    ),
    setMaxOrdersPerDay: useCallback(
      (value: number) => dispatch(setMaxOrdersPerDay(value)),
      [dispatch],
    ),
    setTrailingStop: useCallback(
      (value: boolean) => dispatch(setTrailingStop(value)),
      [dispatch],
    ),
    setTrailingStepPercent: useCallback(
      (value: number) => dispatch(setTrailingStepPercent(value)),
      [dispatch],
    ),
    setBreakEven: useCallback(
      (value: boolean) => dispatch(setBreakEven(value)),
      [dispatch],
    ),
    setBreakEvenTriggerRR: useCallback(
      (value: number) => dispatch(setBreakEvenTriggerRR(value)),
      [dispatch],
    ),
  };

  return {
    ...riskSettings,
    ...actions,
  };
};

// Order Settings Hook
export const useOrderSettings = () => {
  const dispatch = useDispatch();
  const orderSettings = useSelector(selectOrderSettings);

  const actions = {
    setVolumeMode: useCallback(
      (value: string) => dispatch(setVolumeMode(value)),
      [dispatch],
    ),
    setFixedVolume: useCallback(
      (value: number) => dispatch(setFixedVolume(value)),
      [dispatch],
    ),
    setPercentAllocation: useCallback(
      (value: number) => dispatch(setPercentAllocation(value)),
      [dispatch],
    ),
    setLeverage: useCallback(
      (value: number) => dispatch(setLeverage(value)),
      [dispatch],
    ),
    setOrderType: useCallback(
      (value: string) => dispatch(setOrderType(value)),
      [dispatch],
    ),
    setTakeProfitCount: useCallback(
      (value: number) => dispatch(setTakeProfitCount(value)),
      [dispatch],
    ),
    setTakeProfitPercentage: useCallback(
      (value: number) => dispatch(setTakeProfitPercentage(value)),
      [dispatch],
    ),
    setTakeProfitLevels: useCallback(
      (value: Array<{id: string; percent: number; ratio: number}>) =>
        dispatch(setTakeProfitLevels(value)),
      [dispatch],
    ),
  };

  return {
    ...orderSettings,
    ...actions,
  };
};

// Strategy Settings Hook
export const useStrategySettings = () => {
  const dispatch = useDispatch();
  const strategySettings = useSelector(selectStrategySettings);

  const actions = {
    setStrategyType: useCallback(
      (value: string) => dispatch(setStrategyType(value)),
      [dispatch],
    ),
    setMainTimeframe: useCallback(
      (value: string) => dispatch(setMainTimeframe(value)),
      [dispatch],
    ),
    setEmaSettings: useCallback(
      (value: number[]) => dispatch(setEmaSettings(value)),
      [dispatch],
    ),
    setRsiPeriod: useCallback(
      (value: number) => dispatch(setRsiPeriod(value)),
      [dispatch],
    ),
    setRsiOverbought: useCallback(
      (value: number) => dispatch(setRsiOverbought(value)),
      [dispatch],
    ),
    setRsiOversold: useCallback(
      (value: number) => dispatch(setRsiOversold(value)),
      [dispatch],
    ),
    setAdxPeriod: useCallback(
      (value: number) => dispatch(setAdxPeriod(value)),
      [dispatch],
    ),
    setAdxThreshold: useCallback(
      (value: number) => dispatch(setAdxThreshold(value)),
      [dispatch],
    ),
    setVolumeBreakout: useCallback(
      (value: boolean) => dispatch(setVolumeBreakout(value)),
      [dispatch],
    ),
    setAvoidSideway: useCallback(
      (value: boolean) => dispatch(setAvoidSideway(value)),
      [dispatch],
    ),
    setMultiTimeframe: useCallback(
      (value: boolean) => dispatch(setMultiTimeframe(value)),
      [dispatch],
    ),
    setTradingMode: useCallback(
      (value: string) => dispatch(setTradingMode(value)),
      [dispatch],
    ),

    // Supply & Demand Actions
    setSupplyLevels: useCallback(
      (value: number[]) => dispatch(setSupplyLevels(value)),
      [dispatch],
    ),
    setDemandLevels: useCallback(
      (value: number[]) => dispatch(setDemandLevels(value)),
      [dispatch],
    ),
    setSupplyStrength: useCallback(
      (value: number) => dispatch(setSupplyStrength(value)),
      [dispatch],
    ),
    setDemandStrength: useCallback(
      (value: number) => dispatch(setDemandStrength(value)),
      [dispatch],
    ),

    // DCA Strategy Actions
    setDcaLevels: useCallback(
      (value: number) => dispatch(setDcaLevels(value)),
      [dispatch],
    ),
    setDcaStepPercent: useCallback(
      (value: number) => dispatch(setDcaStepPercent(value)),
      [dispatch],
    ),
    setDcaMaxLevels: useCallback(
      (value: number) => dispatch(setDcaMaxLevels(value)),
      [dispatch],
    ),

    // Grid Strategy Actions
    setGridSpacing: useCallback(
      (value: number) => dispatch(setGridSpacing(value)),
      [dispatch],
    ),
    setGridLevels: useCallback(
      (value: number) => dispatch(setGridLevels(value)),
      [dispatch],
    ),
    setGridRebalancePercent: useCallback(
      (value: number) => dispatch(setGridRebalancePercent(value)),
      [dispatch],
    ),
  };

  return {
    ...strategySettings,
    ...actions,
  };
};

// Trading Pairs Hook
export const useTradingPairs = () => {
  const dispatch = useDispatch();
  const pairsSettings = useSelector(selectTradingPairsSettings);

  const actions = {
    setWhitelist: useCallback(
      (value: string[]) => dispatch(setWhitelist(value)),
      [dispatch],
    ),
    setBlacklist: useCallback(
      (value: string[]) => dispatch(setBlacklist(value)),
      [dispatch],
    ),
    setMaxConcurrentPositions: useCallback(
      (value: number) => dispatch(setMaxConcurrentPositions(value)),
      [dispatch],
    ),
  };

  return {
    ...pairsSettings,
    ...actions,
  };
};

// Alerts Settings Hook
export const useAlertsSettings = () => {
  const dispatch = useDispatch();
  const alertsSettings = useSelector(selectAlertsSettings);

  const actions = {
    setTelegramAlerts: useCallback(
      (value: boolean) => dispatch(setTelegramAlerts(value)),
      [dispatch],
    ),
    setBotToken: useCallback(
      (value: string) => dispatch(setBotToken(value)),
      [dispatch],
    ),
    setChatId: useCallback(
      (value: string) => dispatch(setChatId(value)),
      [dispatch],
    ),
    setDiscordAlerts: useCallback(
      (value: boolean) => dispatch(setDiscordAlerts(value)),
      [dispatch],
    ),
    setDiscordWebhook: useCallback(
      (value: string) => dispatch(setDiscordWebhook(value)),
      [dispatch],
    ),
    setSaveTrades: useCallback(
      (value: boolean) => dispatch(setSaveTrades(value)),
      [dispatch],
    ),
    setSaveBacktest: useCallback(
      (value: boolean) => dispatch(setSaveBacktest(value)),
      [dispatch],
    ),
  };

  return {
    ...alertsSettings,
    ...actions,
  };
};

// UI State Hook
export const useBotSettingsUI = () => {
  const dispatch = useDispatch();
  const activeTab = useSelector(selectActiveTab);
  const expandedSections = useSelector(selectExpandedSections);

  const actions = {
    setActiveTab: useCallback(
      (value: string) => dispatch(setActiveTab(value)),
      [dispatch],
    ),
    setExpandedSections: useCallback(
      (value: Partial<typeof expandedSections>) =>
        dispatch(setExpandedSections(value)),
      [dispatch],
    ),
    toggleSection: useCallback(
      (section: keyof typeof expandedSections) =>
        dispatch(toggleSection(section)),
      [dispatch],
    ),
  };

  return {
    activeTab,
    expandedSections,
    ...actions,
  };
};
