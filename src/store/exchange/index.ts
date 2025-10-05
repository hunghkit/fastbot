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
};

export type ExchangeState = {
  exchanges: ExchangeConnection[];
  selectedExchangeId: string | null;
  isValidating: boolean;
  validationError: string | null;
};

type AddExchangePayload = {
  exchangeKey: string;
  apiKey: string;
  apiSecretKey: string;
  password: string;
};

type UpdateExchangePayload = {
  id: string;
  updates: Partial<ExchangeConnection>;
};

// Async thunk để validate exchange credentials với CCXT
export const validateExchangeCredentials = createAsyncThunk(
  'exchange/validateCredentials',
  async ({exchangeKey, apiKey, apiSecretKey, password}: AddExchangePayload) => {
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
      const exchangeId = `${exchangeKey.toLowerCase()}_${Date.now()}`;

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
  } as ExchangeState,
  reducers: {
    addExchange: (state, {payload}: {payload: ExchangeConnection}) => {
      // Check if exchange with same name already exists
      const existingIndex = state.exchanges.findIndex(
        ex => ex.exchangeName === payload.exchangeName,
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
        };

        // Add or update exchange
        const existingIndex = state.exchanges?.findIndex(
          ex => ex.exchangeName === newExchange.exchangeName,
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
} = slice.actions;

export default slice.reducer;
