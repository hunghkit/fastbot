// Redux Store for Exchange Data
import {createSlice, PayloadAction} from '@reduxjs/toolkit';

export interface SymbolData {
  symbol: string;
  exchangeId: string;
  ticker: any;
  ohlcv: any[];
  technicalIndicators: any;
  lastUpdated: number;
  error?: string;
}

interface ExchangeDataState {
  symbols: {[key: string]: SymbolData}; // key format: "exchangeId_symbol"
  isLoading: boolean;
  lastGlobalUpdate: number;
  error: string | null;
}

const initialState: ExchangeDataState = {
  symbols: {},
  isLoading: false,
  lastGlobalUpdate: 0,
  error: null,
};

const exchangeDataSlice = createSlice({
  name: 'exchangeData',
  initialState,
  reducers: {
    // Update symbol data
    updateSymbolData: (state, action: PayloadAction<SymbolData>) => {
      const {symbol, exchangeId} = action.payload;
      const key = `${exchangeId}_${symbol}`;

      state.symbols[key] = {
        ...action.payload,
        lastUpdated: Date.now(),
      };

      state.lastGlobalUpdate = Date.now();
      state.error = null;
    },

    // Remove symbol data
    removeSymbolData: (
      state,
      action: PayloadAction<{exchangeId: string; symbol: string}>,
    ) => {
      const {exchangeId, symbol} = action.payload;
      const key = `${exchangeId}_${symbol}`;

      delete state.symbols[key];
    },

    // Set loading state
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    // Set error
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    // Clear all data
    clearAllData: state => {
      state.symbols = {};
      state.isLoading = false;
      state.lastGlobalUpdate = 0;
      state.error = null;
    },

    // Update multiple symbols at once
    updateMultipleSymbols: (state, action: PayloadAction<SymbolData[]>) => {
      action.payload.forEach(symbolData => {
        const key = `${symbolData.exchangeId}_${symbolData.symbol}`;
        state.symbols[key] = {
          ...symbolData,
          lastUpdated: Date.now(),
        };
      });

      state.lastGlobalUpdate = Date.now();
      state.error = null;
    },
  },
});

export const {
  updateSymbolData,
  removeSymbolData,
  setLoading,
  setError,
  clearAllData,
  updateMultipleSymbols,
} = exchangeDataSlice.actions;

export default exchangeDataSlice.reducer;

// Selectors
export const selectSymbolData = (
  state: any,
  exchangeId: string,
  symbol: string,
) => {
  const key = `${exchangeId}_${symbol}`;
  return state.exchangeData?.symbols?.[key] || null;
};

export const selectAllSymbols = (state: any) => {
  return state.exchangeData?.symbols || {};
};

export const selectSymbolsByExchange = (state: any, exchangeId: string) => {
  const symbols = state.exchangeData?.symbols || {};
  return Object.values(symbols).filter(
    (data: any) => data.exchangeId === exchangeId,
  );
};

export const selectIsLoading = (state: any) => {
  return state.exchangeData?.isLoading || false;
};

export const selectLastUpdate = (state: any) => {
  return state.exchangeData?.lastGlobalUpdate || 0;
};

export const selectError = (state: any) => {
  return state.exchangeData?.error || null;
};

// Helper functions
export const getSymbolKey = (exchangeId: string, symbol: string): string => {
  return `${exchangeId}_${symbol}`;
};

export const isSymbolDataFresh = (
  symbolData: SymbolData | null,
  maxAge: number = 60000,
): boolean => {
  if (!symbolData) return false;
  return Date.now() - symbolData.lastUpdated < maxAge;
};

export const getSymbolPrice = (symbolData: SymbolData | null): number => {
  return symbolData?.ticker?.last || symbolData?.ticker?.close || 0;
};

export const getSymbolChange24h = (symbolData: SymbolData | null): number => {
  return symbolData?.ticker?.percentage || 0;
};

export const getSymbolVolume24h = (symbolData: SymbolData | null): number => {
  return symbolData?.ticker?.quoteVolume || symbolData?.ticker?.baseVolume || 0;
};

export const getTechnicalIndicators = (symbolData: SymbolData | null) => {
  return symbolData?.technicalIndicators || null;
};
