import {createSlice, PayloadAction} from '@reduxjs/toolkit';

// BotSettings State Interface
export interface BotSettingsState {
  // Exchange Settings
  exchange: string;

  // Risk Management
  riskRewardRatio: number;
  riskPerTrade: number;
  maxDrawdown: number;
  maxOrdersPerDay: number;
  trailingStop: boolean;
  trailingStepPercent: number;
  breakEven: boolean;
  breakEvenTriggerRR: number;

  // Order Settings
  volumeMode: string;
  fixedVolume: number;
  percentAllocation: number;
  leverage: number;
  orderType: string;
  takeProfitCount: number;
  takeProfitLevels: Array<{
    id: string;
    percent: number;
    ratio: number;
  }>;

  // Strategy Settings
  strategyType: string; // DCA, Grid, Trend, Scalping, Swing
  mainTimeframe: string;
  emaSettings: number[];
  rsiPeriod: number;
  rsiOverbought: number;
  rsiOversold: number;
  adxPeriod: number;
  adxThreshold: number;
  volumeBreakout: boolean;
  avoidSideway: boolean;
  multiTimeframe: boolean;
  tradingMode: string;

  // Supply & Demand Settings
  supplyLevels: number[];
  demandLevels: number[];
  supplyStrength: number;
  demandStrength: number;

  // DCA Strategy Settings
  dcaLevels: number;
  dcaStepPercent: number;
  dcaMaxLevels: number;

  // Grid Strategy Settings
  gridSpacing: number;
  gridLevels: number;
  gridRebalancePercent: number;

  // Trading Pairs
  whitelist: string[];
  blacklist: string[];
  maxConcurrentPositions: number;

  // Alerts & Monitoring
  telegramAlerts: boolean;
  botToken: string;
  chatId: string;
  discordAlerts: boolean;
  discordWebhook: string;
  saveTrades: boolean;
  saveBacktest: boolean;

  // UI State
  activeTab: string;
  expandedSections: {
    risk: boolean;
    order: boolean;
    strategy: boolean;
    pairs: boolean;
    alerts: boolean;
  };
}

const initialState: BotSettingsState = {
  // Exchange Settings
  exchange: 'binance',

  // Risk Management
  riskRewardRatio: 2.0,
  riskPerTrade: 2,
  maxDrawdown: 15,
  maxOrdersPerDay: 10,
  trailingStop: false,
  trailingStepPercent: 0.5,
  breakEven: false,
  breakEvenTriggerRR: 1.5,

  // Order Settings
  volumeMode: '% Balance',
  fixedVolume: 100,
  percentAllocation: 5,
  leverage: 10,
  orderType: 'Market',
  takeProfitCount: 4,
  takeProfitLevels: [
    {id: '1', percent: 25, ratio: 1.5},
    {id: '2', percent: 50, ratio: 2.0},
  ],

  // Strategy Settings
  strategyType: 'Trend',
  mainTimeframe: '1h',
  emaSettings: [34, 89, 200],
  rsiPeriod: 14,
  rsiOverbought: 70,
  rsiOversold: 30,
  adxPeriod: 14,
  adxThreshold: 25,
  volumeBreakout: true,
  avoidSideway: true,
  multiTimeframe: false,
  tradingMode: 'Swing',

  // Supply & Demand Settings
  supplyLevels: [],
  demandLevels: [],
  supplyStrength: 50,
  demandStrength: 50,

  // DCA Strategy Settings
  dcaLevels: 5,
  dcaStepPercent: 2.0,
  dcaMaxLevels: 10,

  // Grid Strategy Settings
  gridSpacing: 1.0,
  gridLevels: 10,
  gridRebalancePercent: 5.0,

  // Trading Pairs
  whitelist: ['BTCUSDT', 'ETHUSDT', 'ADAUSDT'],
  blacklist: ['DOGEUSDT'],
  maxConcurrentPositions: 5,

  // Alerts & Monitoring
  telegramAlerts: false,
  botToken: '',
  chatId: '',
  discordAlerts: false,
  discordWebhook: '',
  saveTrades: true,
  saveBacktest: true,

  // UI State
  activeTab: 'exchange',
  expandedSections: {
    exchange: true,
    risk: false,
    order: false,
    strategy: false,
    pairs: false,
    alerts: false,
  },
};

const botSettingsSlice = createSlice({
  name: 'botSettings',
  initialState,
  reducers: {
    // Exchange Settings Actions
    setExchange: (state, action: PayloadAction<string>) => {
      state.exchange = action.payload;
    },

    // Risk Management Actions
    setRiskRewardRatio: (state, action: PayloadAction<number>) => {
      state.riskRewardRatio = action.payload;
    },
    setRiskPerTrade: (state, action: PayloadAction<number>) => {
      state.riskPerTrade = action.payload;
    },
    setMaxDrawdown: (state, action: PayloadAction<number>) => {
      state.maxDrawdown = action.payload;
    },
    setMaxOrdersPerDay: (state, action: PayloadAction<number>) => {
      state.maxOrdersPerDay = action.payload;
    },
    setTrailingStop: (state, action: PayloadAction<boolean>) => {
      state.trailingStop = action.payload;
    },
    setTrailingStepPercent: (state, action: PayloadAction<number>) => {
      state.trailingStepPercent = action.payload;
    },
    setBreakEven: (state, action: PayloadAction<boolean>) => {
      state.breakEven = action.payload;
    },
    setBreakEvenTriggerRR: (state, action: PayloadAction<number>) => {
      state.breakEvenTriggerRR = action.payload;
    },

    // Order Settings Actions
    setVolumeMode: (state, action: PayloadAction<string>) => {
      state.volumeMode = action.payload;
    },
    setFixedVolume: (state, action: PayloadAction<number>) => {
      state.fixedVolume = action.payload;
    },
    setPercentAllocation: (state, action: PayloadAction<number>) => {
      state.percentAllocation = action.payload;
    },
    setLeverage: (state, action: PayloadAction<number>) => {
      state.leverage = action.payload;
    },
    setOrderType: (state, action: PayloadAction<string>) => {
      state.orderType = action.payload;
    },
    setTakeProfitCount: (state, action: PayloadAction<number>) => {
      state.takeProfitCount = action.payload;
      // Auto-generate takeProfitLevels based on count and riskRewardRatio
      const levels = [];
      const riskRewardRatio = state.riskRewardRatio;
      for (let i = 1; i <= action.payload; i++) {
        const ratio = riskRewardRatio + (i - 1) * 0.5; // Increment by 0.5R each level
        const percent = (100 / action.payload) * i; // Distribute percentage evenly
        levels.push({
          id: i.toString(),
          percent: Math.round(percent),
          ratio: ratio,
        });
      }
      state.takeProfitLevels = levels;
    },
    setTakeProfitLevels: (
      state,
      action: PayloadAction<
        Array<{id: string; percent: number; ratio: number}>
      >,
    ) => {
      state.takeProfitLevels = action.payload;
    },

    // Strategy Settings Actions
    setStrategyType: (state, action: PayloadAction<string>) => {
      state.strategyType = action.payload;
    },
    setMainTimeframe: (state, action: PayloadAction<string>) => {
      state.mainTimeframe = action.payload;
    },
    setEmaSettings: (state, action: PayloadAction<number[]>) => {
      state.emaSettings = action.payload;
    },
    setRsiPeriod: (state, action: PayloadAction<number>) => {
      state.rsiPeriod = action.payload;
    },
    setRsiOverbought: (state, action: PayloadAction<number>) => {
      state.rsiOverbought = action.payload;
    },
    setRsiOversold: (state, action: PayloadAction<number>) => {
      state.rsiOversold = action.payload;
    },
    setAdxPeriod: (state, action: PayloadAction<number>) => {
      state.adxPeriod = action.payload;
    },
    setAdxThreshold: (state, action: PayloadAction<number>) => {
      state.adxThreshold = action.payload;
    },
    setVolumeBreakout: (state, action: PayloadAction<boolean>) => {
      state.volumeBreakout = action.payload;
    },
    setAvoidSideway: (state, action: PayloadAction<boolean>) => {
      state.avoidSideway = action.payload;
    },
    setMultiTimeframe: (state, action: PayloadAction<boolean>) => {
      state.multiTimeframe = action.payload;
    },
    setTradingMode: (state, action: PayloadAction<string>) => {
      state.tradingMode = action.payload;
    },

    // Supply & Demand Actions
    setSupplyLevels: (state, action: PayloadAction<number[]>) => {
      state.supplyLevels = action.payload;
    },
    setDemandLevels: (state, action: PayloadAction<number[]>) => {
      state.demandLevels = action.payload;
    },
    setSupplyStrength: (state, action: PayloadAction<number>) => {
      state.supplyStrength = action.payload;
    },
    setDemandStrength: (state, action: PayloadAction<number>) => {
      state.demandStrength = action.payload;
    },

    // DCA Strategy Actions
    setDcaLevels: (state, action: PayloadAction<number>) => {
      state.dcaLevels = action.payload;
    },
    setDcaStepPercent: (state, action: PayloadAction<number>) => {
      state.dcaStepPercent = action.payload;
    },
    setDcaMaxLevels: (state, action: PayloadAction<number>) => {
      state.dcaMaxLevels = action.payload;
    },

    // Grid Strategy Actions
    setGridSpacing: (state, action: PayloadAction<number>) => {
      state.gridSpacing = action.payload;
    },
    setGridLevels: (state, action: PayloadAction<number>) => {
      state.gridLevels = action.payload;
    },
    setGridRebalancePercent: (state, action: PayloadAction<number>) => {
      state.gridRebalancePercent = action.payload;
    },

    // Trading Pairs Actions
    setWhitelist: (state, action: PayloadAction<string[]>) => {
      state.whitelist = action.payload;
    },
    setBlacklist: (state, action: PayloadAction<string[]>) => {
      state.blacklist = action.payload;
    },
    setMaxConcurrentPositions: (state, action: PayloadAction<number>) => {
      state.maxConcurrentPositions = action.payload;
    },

    // Alerts & Monitoring Actions
    setTelegramAlerts: (state, action: PayloadAction<boolean>) => {
      state.telegramAlerts = action.payload;
    },
    setBotToken: (state, action: PayloadAction<string>) => {
      state.botToken = action.payload;
    },
    setChatId: (state, action: PayloadAction<string>) => {
      state.chatId = action.payload;
    },
    setDiscordAlerts: (state, action: PayloadAction<boolean>) => {
      state.discordAlerts = action.payload;
    },
    setDiscordWebhook: (state, action: PayloadAction<string>) => {
      state.discordWebhook = action.payload;
    },
    setSaveTrades: (state, action: PayloadAction<boolean>) => {
      state.saveTrades = action.payload;
    },
    setSaveBacktest: (state, action: PayloadAction<boolean>) => {
      state.saveBacktest = action.payload;
    },

    // UI State Actions
    setActiveTab: (state, action: PayloadAction<string>) => {
      state.activeTab = action.payload;
    },
    setExpandedSections: (
      state,
      action: PayloadAction<Partial<typeof initialState.expandedSections>>,
    ) => {
      state.expandedSections = {...state.expandedSections, ...action.payload};
    },
    toggleSection: (
      state,
      action: PayloadAction<keyof typeof initialState.expandedSections>,
    ) => {
      state.expandedSections[action.payload] =
        !state.expandedSections[action.payload];
    },

    // Bulk Actions
    updateBotSettings: (
      state,
      action: PayloadAction<Partial<BotSettingsState>>,
    ) => {
      return {...state, ...action.payload};
    },
    resetBotSettings: () => initialState,
  },
});

export const {
  // Exchange Settings
  setExchange,

  // Risk Management
  setRiskRewardRatio,
  setRiskPerTrade,
  setMaxDrawdown,
  setMaxOrdersPerDay,
  setTrailingStop,
  setTrailingStepPercent,
  setBreakEven,
  setBreakEvenTriggerRR,

  // Order Settings
  setVolumeMode,
  setFixedVolume,
  setPercentAllocation,
  setLeverage,
  setOrderType,
  setTakeProfitCount,
  setTakeProfitLevels,

  // Strategy Settings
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

  // Supply & Demand Settings
  setSupplyLevels,
  setDemandLevels,
  setSupplyStrength,
  setDemandStrength,

  // DCA Strategy Settings
  setDcaLevels,
  setDcaStepPercent,
  setDcaMaxLevels,

  // Grid Strategy Settings
  setGridSpacing,
  setGridLevels,
  setGridRebalancePercent,

  // Trading Pairs
  setWhitelist,
  setBlacklist,
  setMaxConcurrentPositions,

  // Alerts & Monitoring
  setTelegramAlerts,
  setBotToken,
  setChatId,
  setDiscordAlerts,
  setDiscordWebhook,
  setSaveTrades,
  setSaveBacktest,

  // UI State
  setActiveTab,
  setExpandedSections,
  toggleSection,

  // Bulk Actions
  updateBotSettings,
  resetBotSettings,
} = botSettingsSlice.actions;

export default botSettingsSlice.reducer;
