// CCXT Redux Store
import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import ccxt from 'ccxt';

// Types
export interface Ticker {
  symbol: string;
  last: number;
  percentage: number;
  quoteVolume: number;
  baseVolume?: number;
  high?: number;
  low?: number;
  bid?: number;
  ask?: number;
  timestamp?: number;
}

export interface Balance {
  free: number;
  used: number;
  total: number;
}

export interface Market {
  id: string;
  symbol: string;
  base: string;
  quote: string;
  active: boolean;
  precision: {
    amount: number;
    price: number;
  };
  limits: {
    amount: {
      min: number;
      max: number;
    };
    price: {
      min: number;
      max: number;
    };
  };
}

export interface ExchangeInfo {
  id: string;
  name: string;
  countries: string[];
  version: string;
  certified: boolean;
  pro: boolean;
  has: {
    [key: string]: boolean;
  };
}

export interface CCXTState {
  // Exchange info
  exchanges: ExchangeInfo[];
  selectedExchange: string | null;

  // Markets
  markets: {[exchangeId: string]: Market[]};
  marketsLoading: boolean;
  marketsError: string | null;

  // Tickers
  tickers: {[exchangeId: string]: Ticker[]};
  tickersLoading: boolean;
  tickersError: string | null;

  // Balance
  balance: {[exchangeId: string]: {[currency: string]: Balance}};
  balanceLoading: boolean;
  balanceError: string | null;

  // General
  loading: boolean;
  error: string | null;
}

const initialState: CCXTState = {
  exchanges: [],
  selectedExchange: null,
  markets: {},
  marketsLoading: false,
  marketsError: null,
  tickers: {},
  tickersLoading: false,
  tickersError: null,
  balance: {},
  balanceLoading: false,
  balanceError: null,
  loading: false,
  error: null,
};

// Async Thunks
export const fetchExchanges = createAsyncThunk(
  'ccxt/fetchExchanges',
  async () => {
    try {
      const exchangeIds = Object.keys(ccxt.exchanges);
      const exchanges: ExchangeInfo[] = exchangeIds.map(id => {
        const ExchangeClass = ccxt[id];
        if (ExchangeClass) {
          const exchange = new ExchangeClass();
          return {
            id,
            name: exchange.name || id,
            countries: exchange.countries || [],
            version: exchange.version || '1.0',
            certified: exchange.certified || false,
            pro: exchange.pro || false,
            has: exchange.has || {},
          };
        }
        return {
          id,
          name: id,
          countries: [],
          version: '1.0',
          certified: false,
          pro: false,
          has: {},
        };
      });
      return exchanges;
    } catch (error) {
      throw new Error(`Failed to fetch exchanges: ${error.message}`);
    }
  },
);

export const fetchMarkets = createAsyncThunk(
  'ccxt/fetchMarkets',
  async (exchangeId: string) => {
    try {
      const ExchangeClass = ccxt[exchangeId];
      if (!ExchangeClass) {
        throw new Error(`Exchange ${exchangeId} not found`);
      }

      const exchange = new ExchangeClass();
      const marketsData = await exchange.loadMarkets();

      const markets: Market[] = Object.values(marketsData).map(
        (market: any) => ({
          id: market.id,
          symbol: market.symbol,
          base: market.base,
          quote: market.quote,
          active: market.active,
          precision: {
            amount: market.precision?.amount || 8,
            price: market.precision?.price || 8,
          },
          limits: {
            amount: {
              min: market.limits?.amount?.min || 0,
              max: market.limits?.amount?.max || Number.MAX_SAFE_INTEGER,
            },
            price: {
              min: market.limits?.price?.min || 0,
              max: market.limits?.price?.max || Number.MAX_SAFE_INTEGER,
            },
          },
        }),
      );

      return {exchangeId, markets};
    } catch (error) {
      throw new Error(
        `Failed to fetch markets for ${exchangeId}: ${error.message}`,
      );
    }
  },
);

export const fetchTickers = createAsyncThunk(
  'ccxt/fetchTickers',
  async (exchangeId: string) => {
    try {
      const ExchangeClass = ccxt[exchangeId];
      if (!ExchangeClass) {
        throw new Error(`Exchange ${exchangeId} not found`);
      }

      const exchange = new ExchangeClass();
      const tickersData = await exchange.fetchTickers();

      const tickers: Ticker[] = Object.entries(tickersData).map(
        ([symbol, ticker]: [string, any]) => ({
          symbol,
          last: ticker.last || 0,
          percentage: ticker.percentage || 0,
          quoteVolume: ticker.quoteVolume || 0,
          baseVolume: ticker.baseVolume || 0,
          high: ticker.high || 0,
          low: ticker.low || 0,
          bid: ticker.bid || 0,
          ask: ticker.ask || 0,
          timestamp: ticker.timestamp || Date.now(),
        }),
      );

      return {exchangeId, tickers};
    } catch (error) {
      throw new Error(
        `Failed to fetch tickers for ${exchangeId}: ${error.message}`,
      );
    }
  },
);

export const fetchBalance = createAsyncThunk(
  'ccxt/fetchBalance',
  async ({
    exchangeKey,
    apiKey,
    secret,
    password,
    ...extractParams
  }: {
    exchangeKey: keyof typeof ccxt;
    apiKey?: string;
    secret?: string;
    password?: string;
  }) => {
    try {
      const ExchangeClass = ccxt[exchangeKey] as any;

      if (!ExchangeClass) {
        throw new Error(`Exchange ${exchangeKey} not found`);
      }

      const exchange = new ExchangeClass({
        apiKey: apiKey || '',
        secret: secret || '',
        password: password || '',
        ...extractParams,
      });

      const balanceData = await exchange.fetchBalance();

      const balance: {[currency: string]: Balance} = {};
      Object.entries(balanceData).forEach(([currency, bal]: [string, any]) => {
        if (typeof bal === 'object' && bal.free !== undefined) {
          balance[currency] = {
            free: bal.free || 0,
            used: bal.used || 0,
            total: bal.total || 0,
          };
        }
      });

      return {exchangeKey, balance};
    } catch (error) {
      console.log(
        `Failed to fetch balance for ${exchangeKey}: ${error.message}`,
      );
    }
  },
);

// Slice
const ccxtSlice = createSlice({
  name: 'ccxt',
  initialState,
  reducers: {
    setSelectedExchange: (state, action: PayloadAction<string>) => {
      state.selectedExchange = action.payload;
    },
    clearError: state => {
      state.error = null;
      state.marketsError = null;
      state.tickersError = null;
      state.balanceError = null;
    },
    clearMarkets: state => {
      state.markets = {};
      state.marketsError = null;
    },
    clearTickers: state => {
      state.tickers = {};
      state.tickersError = null;
    },
    clearBalance: state => {
      state.balance = {};
      state.balanceError = null;
    },
  },
  extraReducers: builder => {
    // Fetch Exchanges
    builder
      .addCase(fetchExchanges.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchExchanges.fulfilled, (state, action) => {
        state.loading = false;
        state.exchanges = action.payload;
      })
      .addCase(fetchExchanges.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch exchanges';
      });

    // Fetch Markets
    builder
      .addCase(fetchMarkets.pending, state => {
        state.marketsLoading = true;
        state.marketsError = null;
      })
      .addCase(fetchMarkets.fulfilled, (state, action) => {
        state.marketsLoading = false;
        state.markets[action.payload.exchangeId] = action.payload.markets;
      })
      .addCase(fetchMarkets.rejected, (state, action) => {
        state.marketsLoading = false;
        state.marketsError = action.error.message || 'Failed to fetch markets';
      });

    // Fetch Tickers
    builder
      .addCase(fetchTickers.pending, state => {
        state.tickersLoading = true;
        state.tickersError = null;
      })
      .addCase(fetchTickers.fulfilled, (state, action) => {
        state.tickersLoading = false;
        state.tickers[action.payload.exchangeId] = action.payload.tickers;
      })
      .addCase(fetchTickers.rejected, (state, action) => {
        state.tickersLoading = false;
        state.tickersError = action.error.message || 'Failed to fetch tickers';
      });

    // Fetch Balance
    builder
      .addCase(fetchBalance.pending, state => {
        state.balanceLoading = true;
        state.balanceError = null;
      })
      .addCase(fetchBalance.fulfilled, (state, action) => {
        state.balanceLoading = false;
        state.balance[action.payload.exchangeKey] = action.payload.balance;
      })
      .addCase(fetchBalance.rejected, (state, action) => {
        state.balanceLoading = false;
        state.balanceError = action.error.message || 'Failed to fetch balance';
      });
  },
});

export const {
  setSelectedExchange,
  clearError,
  clearMarkets,
  clearTickers,
  clearBalance,
} = ccxtSlice.actions;

export default ccxtSlice.reducer;
