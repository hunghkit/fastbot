import {createSlice, PayloadAction} from '@reduxjs/toolkit';

// Bot Management State Interface
export interface BotManagementState {
  bots: Bot[];
  masterSettings: MasterBotSettings | null;
  isLoading: boolean;
  error: string | null;
}

export interface Bot {
  id: string;
  name: string;
  status: 'stopped' | 'running' | 'paused';
  strategy: string;
  exchange: string;
  symbol: string;
  stats: BotStats;
  settings: BotSettings;
  createdAt: string;
  lastActive: string;
}

export interface BotStats {
  totalPnl: number;
  totalTrades: number;
  winRate: number;
  activePositions: number;
  activeOrders: number;
  dailyPnl: number;
}

export interface BotSettings {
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

  // Stop Loss Settings
  stopLossMode: 'risk' | 'price' | 'supply_demand';
  stopLossPrice: number;
  stopLossCandles: number;
  stopLossSupplyDemandEnabled: boolean;

  // DCA Strategy Settings
  dcaLevels: number;
  dcaStepPercent: number;
  dcaMaxLevels: number;
  dcaEnabled: boolean;
  dcaMode: 'price' | 'percentage';
  dcaPrice: number;
  dcaPercentage: number;

  // Grid Strategy Settings
  gridSpacing: number;
  gridLevels: number;
  gridRebalancePercent: number;
  gridRangePercent: number;
  gridSLDistancePercent: number;
  gridPriceRangeMode: 'percentage' | 'fixed';
  gridMinPrice: number;
  gridMaxPrice: number;
  gridMinPricePercent: number;
  gridMaxPricePercent: number;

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
}

export interface MasterBotSettings {
  id: string;
  name: string;
  settings: BotSettings;
  createdAt: string;
  updatedAt: string;
}

const defaultBotSettings: BotSettings = {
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
    {id: '3', percent: 75, ratio: 2.5},
    {id: '4', percent: 100, ratio: 3.0},
  ],

  // Strategy Settings
  strategyType: 'Trend',
  mainTimeframe: '1h',
  emaSettings: [21, 50, 89, 200],
  rsiPeriod: 14,
  rsiOverbought: 70,
  rsiOversold: 30,
  adxPeriod: 14,
  adxThreshold: 25,
  volumeBreakout: true,
  avoidSideway: true,
  multiTimeframe: false,
  tradingMode: 'Manual',

  // Supply & Demand Settings
  supplyLevels: [],
  demandLevels: [],
  supplyStrength: 50,
  demandStrength: 50,

  // Stop Loss Settings
  stopLossMode: 'risk',
  stopLossPrice: 0,
  stopLossCandles: 20,
  stopLossSupplyDemandEnabled: false,

  // DCA Strategy Settings
  dcaLevels: 5,
  dcaStepPercent: 2.0,
  dcaMaxLevels: 10,
  dcaEnabled: false,
  dcaMode: 'percentage',
  dcaPrice: 0,
  dcaPercentage: 5,

  // Grid Strategy Settings
  gridSpacing: 1.0,
  gridLevels: 10,
  gridRebalancePercent: 5.0,
  gridRangePercent: 3.0,
  gridSLDistancePercent: 2.0,
  gridPriceRangeMode: 'percentage',
  gridMinPrice: 0,
  gridMaxPrice: 0,
  gridMinPricePercent: 5.0,
  gridMaxPricePercent: 5.0,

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
};

const initialState: BotManagementState = {
  bots: [],
  masterSettings: null,
  isLoading: false,
  error: null,
};

const botManagementSlice = createSlice({
  name: 'botManagement',
  initialState,
  reducers: {
    // Master Settings Actions
    setMasterSettings: (state, action: PayloadAction<MasterBotSettings>) => {
      state.masterSettings = action.payload;
    },
    updateMasterSettings: (
      state,
      action: PayloadAction<Partial<BotSettings>>,
    ) => {
      if (state.masterSettings) {
        state.masterSettings.settings = {
          ...state.masterSettings.settings,
          ...action.payload,
        };
        state.masterSettings.updatedAt = new Date().toISOString();
      }
    },
    clearMasterSettings: state => {
      state.masterSettings = null;
    },

    // Bot CRUD Actions
    addBot: (
      state,
      action: PayloadAction<Omit<Bot, 'id' | 'createdAt' | 'lastActive'>>,
    ) => {
      const newBot: Bot = {
        ...action.payload,
        id: Date.now().toString(),
        createdAt: new Date().toISOString().split('T')[0],
        lastActive: new Date().toISOString().split('T')[0],
      };
      state.bots.push(newBot);
    },
    updateBot: (
      state,
      action: PayloadAction<{id: string; updates: Partial<Bot>}>,
    ) => {
      const {id, updates} = action.payload;
      const botIndex = state.bots.findIndex(bot => bot.id === id);
      if (botIndex !== -1) {
        state.bots[botIndex] = {
          ...state.bots[botIndex],
          ...updates,
          lastActive: new Date().toISOString().split('T')[0],
        };
      }
    },
    deleteBot: (state, action: PayloadAction<string>) => {
      state.bots = state.bots.filter(bot => bot.id !== action.payload);
    },
    updateBotStatus: (
      state,
      action: PayloadAction<{
        id: string;
        status: 'stopped' | 'running' | 'paused';
      }>,
    ) => {
      const {id, status} = action.payload;
      const botIndex = state.bots.findIndex(bot => bot.id === id);
      if (botIndex !== -1) {
        state.bots[botIndex].status = status;
        state.bots[botIndex].lastActive = new Date()
          .toISOString()
          .split('T')[0];
      }
    },
    updateBotSettings: (
      state,
      action: PayloadAction<{id: string; settings: Partial<BotSettings>}>,
    ) => {
      const {id, settings} = action.payload;
      const botIndex = state.bots.findIndex(bot => bot.id === id);
      if (botIndex !== -1) {
        state.bots[botIndex].settings = {
          ...state.bots[botIndex].settings,
          ...settings,
        };
        state.bots[botIndex].lastActive = new Date()
          .toISOString()
          .split('T')[0];
      }
    },
    updateBotStats: (
      state,
      action: PayloadAction<{id: string; stats: Partial<BotStats>}>,
    ) => {
      const {id, stats} = action.payload;
      const botIndex = state.bots.findIndex(bot => bot.id === id);
      if (botIndex !== -1) {
        state.bots[botIndex].stats = {
          ...state.bots[botIndex].stats,
          ...stats,
        };
      }
    },

    // Bulk Actions
    cloneMasterSettingsToBot: (
      state,
      action: PayloadAction<{botId: string; botName: string}>,
    ) => {
      if (state.masterSettings) {
        const {botId, botName} = action.payload;
        const botIndex = state.bots.findIndex(bot => bot.id === botId);
        if (botIndex !== -1) {
          state.bots[botIndex].settings = {...state.masterSettings.settings};
          state.bots[botIndex].name = botName;
          state.bots[botIndex].lastActive = new Date()
            .toISOString()
            .split('T')[0];
        }
      }
    },
    createBotFromMaster: (
      state,
      action: PayloadAction<{
        name: string;
        exchange: string;
        symbol: string;
        customSettings?: any;
      }>,
    ) => {
      if (state.masterSettings) {
        const {name, exchange, symbol, customSettings} = action.payload;
        const newBot: Bot = {
          id: Date.now().toString(),
          name,
          status: 'stopped',
          strategy: state.masterSettings.settings.strategyType || 'Manual',
          exchange,
          symbol,
          stats: {
            totalPnl: 0,
            totalTrades: 0,
            winRate: 0,
            activePositions: 0,
            activeOrders: 0,
            dailyPnl: 0,
          },
          settings: customSettings
            ? {...state.masterSettings.settings, ...customSettings}
            : {...state.masterSettings.settings},
          createdAt: new Date().toISOString().split('T')[0],
          lastActive: new Date().toISOString().split('T')[0],
        };
        state.bots.push(newBot);
      }
    },

    // Loading and Error Actions
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearError: state => {
      state.error = null;
    },

    // Reset Actions
    resetBotManagement: () => initialState,
  },
});

export const {
  // Master Settings
  setMasterSettings,
  updateMasterSettings,
  clearMasterSettings,

  // Bot CRUD
  addBot,
  updateBot,
  deleteBot,
  updateBotStatus,
  updateBotSettings,
  updateBotStats,

  // Bulk Actions
  cloneMasterSettingsToBot,
  createBotFromMaster,

  // Loading and Error
  setLoading,
  setError,
  clearError,

  // Reset
  resetBotManagement,
} = botManagementSlice.actions;

export default botManagementSlice.reducer;
