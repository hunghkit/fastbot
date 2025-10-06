import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import ccxt from 'ccxt';

export type ExchangeConnection = {
  id: string;
  exchangeKey: string;
  exchangeName: string;
  apiKey: string;
  apiSecretKey: string;
  password: string;
  isActive: boolean;
  connectedAt: string;
  lastValidation?: any;
  isValidating?: boolean;
  validationError?: string | null;
  // Additional fields for better management
  lastUsedAt?: string; // Last time this exchange was used
  totalTrades?: number; // Total number of trades made with this exchange
  totalVolume?: number; // Total trading volume
  isDefault?: boolean; // Whether this is the default exchange
};

export type ExchangeState = {
  exchanges: ExchangeConnection[];
  selectedExchangeId: string | null;
  isValidating: boolean;
  validationError: string | null;
  // Additional state for better management
  lastSyncAt?: string; // Last time exchanges were synced
  autoReconnect: boolean; // Whether to automatically reconnect failed exchanges
  maxRetries: number; // Maximum number of retry attempts
};

type AddExchangePayload = {
  exchangeKey: string;
  apiKey: string;
  apiSecretKey: string;
  password: string;
  isDefault?: boolean;
};

type UpdateExchangePayload = {
  id: string;
  updates: Partial<ExchangeConnection>;
};

// Async thunk để validate exchange credentials với CCXT
export const validateExchangeCredentials = createAsyncThunk(
  'exchange/validateCredentials',
  async ({
    exchangeKey,
    apiKey,
    apiSecretKey,
    password,
    isDefault,
  }: AddExchangePayload) => {
    try {
      // Map exchange names to CCXT exchange keys
      const exchangeMap: {[key: string]: string} = {
        Bitget: 'bitget',
        'Bing X': 'bingx',
        Binance: 'binance',
        Bybit: 'bybit',
        Bittrex: 'bittrex',
        Huobi: 'huobi',
        Kucoin: 'kucoin',
        Kraken: 'kraken',
        OKX: 'okx',
      };

      const ccxtExchangeKey =
        exchangeMap[exchangeKey] || exchangeKey.toLowerCase();
      const ExchangeClass = (ccxt as any)[ccxtExchangeKey];

      if (!ExchangeClass) {
        throw new Error(`Exchange ${exchangeKey} không được hỗ trợ`);
      }

      // Tạo exchange instance với credentials
      const exchange = new ExchangeClass({
        apiKey: apiKey,
        secret: apiSecretKey,
        password: password,
        sandbox: false, // Sử dụng production mode
        enableRateLimit: true,
      });

      // Test connection bằng cách fetch account info
      let accountInfo;
      // Thử fetch balance để test credentials
      await exchange.fetchBalance();
      accountInfo = {status: 'connected', message: 'Kết nối thành công'};

      // Generate unique ID for this exchange connection
      const exchangeId = `${exchangeKey.toLowerCase()}_${apiKey.toLowerCase()}`;

      return {
        id: exchangeId,
        exchangeKey,
        ccxtExchangeKey,
        isValid: true,
        accountInfo,
        message: 'Kết nối thành công',
        credentials: {
          apiKey,
          apiSecretKey,
          password,
        },
        metadata: {
          isDefault,
        },
      };
    } catch (error: any) {
      console.error('Exchange validation error:', error);
      throw new Error(`Lỗi kết nối: ${error.message}`);
    }
  },
);

const slice = createSlice({
  name: 'exchange',
  initialState: {
    exchanges: [] as ExchangeConnection[],
    selectedExchangeId: null as string | null,
    isValidating: false,
    validationError: null as string | null,
    lastSyncAt: null as string | null,
    autoReconnect: true,
    maxRetries: 3,
  } as ExchangeState,
  reducers: {
    addExchange: (state, {payload}: {payload: ExchangeConnection}) => {
      // Check if exchange with same name already exists
      const existingIndex = state.exchanges.findIndex(
        ex => ex.id === payload.id,
      );

      if (existingIndex >= 0) {
        // Update existing exchange
        state.exchanges[existingIndex] = payload;
      } else {
        // Add new exchange
        state.exchanges.push(payload);
      }

      // Set as selected if it's the first one
      if (!state.selectedExchangeId) {
        state.selectedExchangeId = payload.id;
      }
    },
    updateExchange: (state, {payload}: {payload: UpdateExchangePayload}) => {
      const index = state.exchanges.findIndex(ex => ex.id === payload.id);
      if (index >= 0) {
        state.exchanges[index] = {
          ...state.exchanges[index],
          ...payload.updates,
        };
      }
    },
    removeExchange: (state, {payload}: {payload: string}) => {
      state.exchanges = state.exchanges.filter(ex => ex.id !== payload);

      // If removed exchange was selected, select another one
      if (state.selectedExchangeId === payload) {
        state.selectedExchangeId =
          state.exchanges.length > 0 ? state.exchanges[0].id : null;
      }
    },
    selectExchange: (state, {payload}: {payload: string}) => {
      state.selectedExchangeId = payload;
    },
    clearValidationError: state => {
      state.validationError = null;
    },
    clearAllExchanges: state => {
      state.exchanges = [];
      state.selectedExchangeId = null;
      state.validationError = null;
    },
    setDefaultExchange: (state, {payload}: {payload: string}) => {
      // Remove default flag from all exchanges
      state.exchanges.forEach(ex => {
        ex.isDefault = false;
      });
      // Set the specified exchange as default
      const exchange = state.exchanges.find(ex => ex.id === payload);
      if (exchange) {
        exchange.isDefault = true;
        state.selectedExchangeId = payload;
      }
    },
    updateExchangeStats: (
      state,
      {
        payload,
      }: {
        payload: {
          exchangeId: string;
          trades?: number;
          volume?: number;
        };
      },
    ) => {
      const exchange = state.exchanges.find(ex => ex.id === payload.exchangeId);
      if (exchange) {
        if (payload.trades !== undefined) {
          exchange.totalTrades = (exchange.totalTrades || 0) + payload.trades;
        }
        if (payload.volume !== undefined) {
          exchange.totalVolume = (exchange.totalVolume || 0) + payload.volume;
        }
        exchange.lastUsedAt = new Date().toISOString();
      }
    },
    syncExchanges: state => {
      state.lastSyncAt = new Date().toISOString();
    },
    setAutoReconnect: (state, {payload}: {payload: boolean}) => {
      state.autoReconnect = payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(validateExchangeCredentials.pending, state => {
        state.isValidating = true;
        state.validationError = null;
      })
      .addCase(validateExchangeCredentials.fulfilled, (state, action) => {
        state.exchanges = state.exchanges || [];
        state.isValidating = false;
        state.validationError = null;

        const hasDefault = state.exchanges.some(ex => ex.isDefault);

        // Create new exchange connection
        const newExchange: ExchangeConnection = {
          id: action.payload.id,
          exchangeKey: action.payload.exchangeKey,
          exchangeName: action.payload.exchangeKey,
          apiKey: action.payload.credentials.apiKey,
          apiSecretKey: action.payload.credentials.apiSecretKey,
          password: action.payload.credentials.password,
          isActive: true,
          connectedAt: new Date().toISOString(),
          lastValidation: action.payload,
          isValidating: false,
          validationError: null,
          isDefault: action.payload.metadata?.isDefault || !hasDefault,
          lastUsedAt: new Date().toISOString(),
          totalTrades: 0,
          totalVolume: 0,
        };

        // Add or update exchange
        const existingIndex = state.exchanges?.findIndex(
          ex => ex.id === newExchange.id,
        );

        if (existingIndex >= 0) {
          state.exchanges[existingIndex] = newExchange;
        } else {
          state.exchanges.push(newExchange);
        }

        // Set as selected if it's the first one
        if (!state.selectedExchangeId) {
          state.selectedExchangeId = newExchange.id;
        }
      })
      .addCase(validateExchangeCredentials.rejected, (state, action) => {
        state.isValidating = false;
        state.validationError = action.error.message || 'Validation failed';
      });
  },
});

export const {
  addExchange,
  updateExchange,
  removeExchange,
  selectExchange,
  clearValidationError,
  clearAllExchanges,
  setDefaultExchange,
  updateExchangeStats,
  syncExchanges,
  setAutoReconnect,
} = slice.actions;

export default slice.reducer;
