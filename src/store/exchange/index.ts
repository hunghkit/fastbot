import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import ccxt from 'ccxt';

export type ApiKey = {
  apiKey?: string;
  apiSecretKey?: string;
  exchangeKey?: string;
  password?: string;
  exchangeName?: string;
  isActive?: boolean;
  connectedAt?: string;
};

type Payload = {
  payload: Partial<ApiKey>;
};

// Async thunk để validate exchange credentials với CCXT
export const validateExchangeCredentials = createAsyncThunk(
  'exchange/validateCredentials',
  async ({
    exchangeKey,
    apiKey,
    apiSecretKey,
    password,
  }: {
    exchangeKey: string;
    apiKey: string;
    apiSecretKey: string;
    password: string;
  }) => {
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

      return {
        exchangeKey,
        ccxtExchangeKey,
        isValid: true,
        accountInfo,
        message: 'Kết nối thành công',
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
    apiKey: '',
    apiSecretKey: '',
    exchangeKey: '',
    password: '',
    exchangeName: '',
    isActive: false,
    connectedAt: '',
    isValidating: false,
    validationError: null,
    lastValidation: null,
  } as ApiKey & {
    isValidating: boolean;
    validationError: string | null;
    lastValidation: any;
  },
  reducers: {
    storeDataAuth: (state, {payload}: Payload) => {
      state.apiKey = payload.apiKey || state.apiKey;
      state.apiSecretKey = payload.apiSecretKey || state.apiSecretKey;
      state.exchangeKey = payload.exchangeKey || state.exchangeKey;
      state.password = payload.password || state.password;
      state.exchangeName = payload.exchangeName || state.exchangeName;
      state.isActive =
        payload.isActive !== undefined ? payload.isActive : state.isActive;
      state.connectedAt = payload.connectedAt || state.connectedAt;
    },
    disconnectExchange: state => {
      state.isActive = false;
      state.exchangeName = '';
      state.connectedAt = '';
      state.validationError = null;
      state.lastValidation = null;
    },
    clearValidationError: state => {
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
        state.isValidating = false;
        state.validationError = null;
        state.lastValidation = action.payload;
        // Tự động set active nếu validation thành công
        state.isActive = true;
        state.exchangeName = action.payload.exchangeKey;
        state.connectedAt = new Date().toISOString();
      })
      .addCase(validateExchangeCredentials.rejected, (state, action) => {
        state.isValidating = false;
        state.validationError = action.error.message || 'Validation failed';
        state.isActive = false;
      });
  },
});

export const {storeDataAuth, disconnectExchange, clearValidationError} =
  slice.actions;

export default slice.reducer;
