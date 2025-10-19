import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';

export interface SymbolSettings {
  symbol: string;

  // Risk Management
  maxPositionSize: number;
  maxDailyLoss: number;
  stopLossPercentage: number;
  takeProfitCount: number;
  takeProfitPercentage?: number;

  // Order Settings
  orderType: 'market' | 'limit' | 'stop';
  orderSize: number;
  leverage: number;

  // Strategy Settings
  strategy: 'manual' | 'dca' | 'grid' | 'martingale';
  enableAutoTrading: boolean;
  enableNotifications: boolean;

  // Metadata
  isCustomized: boolean;
  lastUpdated: number;
}

export interface SymbolSettingsState {
  settings: {[symbol: string]: SymbolSettings};
  loading: {[symbol: string]: boolean};
  errors: {[symbol: string]: string | null};
}

const initialState: SymbolSettingsState = {
  settings: {},
  loading: {},
  errors: {},
};

// Async thunks
export const loadSymbolSettings = createAsyncThunk(
  'symbolSettings/loadSymbolSettings',
  async (symbol: string, {getState, rejectWithValue}) => {
    try {
      // Get BotSettings from Redux state
      const state = getState() as any;
      const symbolSettings = state.symbolSettings?.settings?.[symbol];
      const botSettings = state.botSettings;

      // If symbol settings already exist, return them
      if (symbolSettings) {
        return {symbol, settings: symbolSettings};
      }

      // Create default settings from BotSettings
      const defaultSettings: SymbolSettings = {
        symbol,
        maxPositionSize: botSettings.fixedVolume || 100,
        maxDailyLoss: botSettings.maxDrawdown || 10,
        takeProfitCount: botSettings.takeProfitCount || 1,
        stopLossPercentage: botSettings.riskPerTrade || 2,
        takeProfitPercentage: botSettings.takeProfitPercentage || 2,
        orderType:
          (botSettings.orderType?.toLowerCase() as
            | 'market'
            | 'limit'
            | 'stop') || 'market',
        orderSize: botSettings.fixedVolume || 100,
        leverage: botSettings.leverage || 1,
        strategy:
          (botSettings.tradingMode?.toLowerCase() as
            | 'manual'
            | 'dca'
            | 'grid'
            | 'martingale') || 'manual',
        enableAutoTrading: botSettings.tradingMode !== 'Manual',
        enableNotifications:
          botSettings.telegramAlerts || botSettings.discordAlerts || false,
        isCustomized: false,
        lastUpdated: Date.now(),
      };

      return {symbol, settings: defaultSettings};
    } catch (error: any) {
      return rejectWithValue({error: error.message});
    }
  },
);

export const saveSymbolSettings = createAsyncThunk(
  'symbolSettings/saveSymbolSettings',
  async (
    {symbol, settings}: {symbol: string; settings: Partial<SymbolSettings>},
    {rejectWithValue},
  ) => {
    try {
      // TODO: Save to storage or API
      console.log(`Saving settings for ${symbol}:`, settings);

      return {symbol, settings};
    } catch (error: any) {
      return rejectWithValue({error: error.message});
    }
  },
);

export const resetSymbolSettings = createAsyncThunk(
  'symbolSettings/resetSymbolSettings',
  async (symbol: string, {getState, rejectWithValue}) => {
    try {
      // Get BotSettings from Redux state
      const state = getState() as any;
      const botSettings = state.botSettings;

      // Create reset settings from BotSettings
      const resetSettings: SymbolSettings = {
        symbol,
        maxPositionSize: botSettings.fixedVolume,
        maxDailyLoss: botSettings.maxDrawdown,
        takeProfitCount: botSettings.takeProfitCount,
        stopLossPercentage: botSettings.riskPerTrade,
        takeProfitPercentage: botSettings.riskRewardRatio,
        orderType: botSettings.orderType?.toLowerCase() as
          | 'market'
          | 'limit'
          | 'stop',
        orderSize: botSettings.fixedVolume,
        leverage: botSettings.leverage,
        strategy: botSettings.tradingMode?.toLowerCase() as
          | 'manual'
          | 'dca'
          | 'grid'
          | 'martingale',
        enableAutoTrading: botSettings.tradingMode !== 'Manual',
        enableNotifications:
          botSettings.telegramAlerts || botSettings.discordAlerts,
        isCustomized: false,
        lastUpdated: Date.now(),
      };

      return {symbol, settings: resetSettings};
    } catch (error: any) {
      return rejectWithValue({error: error.message});
    }
  },
);

const symbolSettingsSlice = createSlice({
  name: 'symbolSettings',
  initialState,
  reducers: {
    updateSymbolSetting: (
      state,
      action: PayloadAction<{
        symbol: string;
        key: keyof SymbolSettings;
        value: any;
      }>,
    ) => {
      const {symbol, key, value} = action.payload;

      if (!state.settings[symbol]) {
        // Get BotSettings from state
        const botSettings = (state as any).botSettings || {};

        state.settings[symbol] = {
          symbol,
          maxPositionSize: botSettings.fixedVolume || 1000,
          maxDailyLoss: botSettings.maxDrawdown || 100,
          stopLossPercentage: botSettings.riskPerTrade || 2,
          takeProfitCount: botSettings.takeProfitCount || 1,
          takeProfitPercentage: botSettings.riskRewardRatio || 5,
          orderType: (botSettings.orderType || 'market').toLowerCase() as
            | 'market'
            | 'limit'
            | 'stop',
          orderSize: botSettings.fixedVolume || 100,
          leverage: botSettings.leverage || 1,
          strategy: (botSettings.tradingMode || 'manual').toLowerCase() as
            | 'manual'
            | 'dca'
            | 'grid'
            | 'martingale',
          enableAutoTrading: botSettings.tradingMode !== 'Manual' || false,
          enableNotifications:
            botSettings.telegramAlerts || botSettings.discordAlerts || true,
          isCustomized: false,
          lastUpdated: Date.now(),
        };
      }

      state.settings[symbol] = {
        ...state.settings[symbol],
        [key]: value,
        isCustomized: true,
        lastUpdated: Date.now(),
      };
    },

    clearSymbolSettings: (state, action: PayloadAction<string>) => {
      const symbol = action.payload;
      delete state.settings[symbol];
      delete state.loading[symbol];
      delete state.errors[symbol];
    },

    clearAllSymbolSettings: state => {
      state.settings = {};
      state.loading = {};
      state.errors = {};
    },

    clearSymbolErrors: (state, action: PayloadAction<string>) => {
      const symbol = action.payload;
      state.errors[symbol] = null;
    },
  },
  extraReducers: builder => {
    // Load Symbol Settings
    builder
      .addCase(loadSymbolSettings.pending, (state, action) => {
        const symbol = action.meta.arg;
        state.loading[symbol] = true;
        state.errors[symbol] = null;
      })
      .addCase(loadSymbolSettings.fulfilled, (state, action) => {
        const {symbol, settings} = action.payload;
        state.settings[symbol] = settings;
        state.loading[symbol] = false;
      })
      .addCase(loadSymbolSettings.rejected, (state, action) => {
        const symbol = action.meta.arg;
        state.loading[symbol] = false;
        state.errors[symbol] =
          (action.payload as any)?.error || 'Failed to load settings';
      });

    // Save Symbol Settings
    builder
      .addCase(saveSymbolSettings.pending, (state, action) => {
        const symbol = action.meta.arg.symbol;
        state.loading[symbol] = true;
        state.errors[symbol] = null;
      })
      .addCase(saveSymbolSettings.fulfilled, (state, action) => {
        const {symbol, settings} = action.payload;
        if (state.settings[symbol]) {
          state.settings[symbol] = {
            ...state.settings[symbol],
            ...settings,
            lastUpdated: Date.now(),
          };
        } else {
          // Create new settings if they don't exist
          state.settings[symbol] = {
            symbol,
            maxPositionSize: 0,
            maxDailyLoss: 0,
            stopLossPercentage: 0,
            takeProfitCount: 1,
            takeProfitPercentage: 0,
            orderType: 'market',
            orderSize: 0,
            leverage: 1,
            strategy: 'manual',
            enableAutoTrading: false,
            enableNotifications: false,
            isCustomized: true,
            lastUpdated: Date.now(),
            ...settings,
          };
        }
        state.loading[symbol] = false;
      })
      .addCase(saveSymbolSettings.rejected, (state, action) => {
        const symbol = action.meta.arg.symbol;
        state.loading[symbol] = false;
        state.errors[symbol] =
          (action.payload as any)?.error || 'Failed to save settings';
      });

    // Reset Symbol Settings
    builder
      .addCase(resetSymbolSettings.pending, (state, action) => {
        const symbol = action.meta.arg;
        state.loading[symbol] = true;
        state.errors[symbol] = null;
      })
      .addCase(resetSymbolSettings.fulfilled, (state, action) => {
        const symbol = action.payload.symbol;
        // Reset to default settings
        state.settings[symbol] = {
          symbol,
          maxPositionSize: 1000,
          maxDailyLoss: 100,
          stopLossPercentage: 2,
          takeProfitCount: 1,
          takeProfitPercentage: 5,
          orderType: 'market',
          orderSize: 100,
          leverage: 1,
          strategy: 'manual',
          enableAutoTrading: false,
          enableNotifications: true,
          isCustomized: false,
          lastUpdated: Date.now(),
        };
        state.loading[symbol] = false;
      })
      .addCase(resetSymbolSettings.rejected, (state, action) => {
        const symbol = action.meta.arg;
        state.loading[symbol] = false;
        state.errors[symbol] =
          (action.payload as any)?.error || 'Failed to reset settings';
      });
  },
});

export const {
  updateSymbolSetting,
  clearSymbolSettings,
  clearAllSymbolSettings,
  clearSymbolErrors,
} = symbolSettingsSlice.actions;

export default symbolSettingsSlice.reducer;
