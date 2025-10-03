import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {TickerData, bitgetService} from '../../services/bitgetService';

interface TickersState {
  tickers: TickerData[];
  topTickers: TickerData[];
  loading: boolean;
  error: string | null;
  lastUpdated: number | null;
  marketStatus: boolean;
}

const initialState: TickersState = {
  tickers: [],
  topTickers: [],
  loading: false,
  error: null,
  lastUpdated: null,
  marketStatus: false,
};

// Async thunks
export const fetchAllTickers = createAsyncThunk(
  'tickers/fetchAll',
  async (_, {rejectWithValue}) => {
    try {
      const tickers = await bitgetService.getAllTickers();
      console.log('tickerstickerstickerstickers:', tickers.length);
      return tickers;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to fetch tickers',
      );
    }
  },
);

export const fetchTopTickers = createAsyncThunk(
  'tickers/fetchTop',
  async (limit: number = 20, {rejectWithValue}) => {
    try {
      const tickers = await bitgetService.getTopTickers(limit);
      return tickers;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to fetch top tickers',
      );
    }
  },
);

export const checkMarketStatus = createAsyncThunk(
  'tickers/checkMarketStatus',
  async (_, {rejectWithValue}) => {
    try {
      const status = await bitgetService.getMarketStatus();
      return status;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error
          ? error.message
          : 'Failed to check market status',
      );
    }
  },
);

const tickersSlice = createSlice({
  name: 'tickers',
  initialState,
  reducers: {
    clearError: state => {
      state.error = null;
    },
    updateTicker: (state, action: PayloadAction<TickerData>) => {
      const index = state.tickers.findIndex(
        ticker => ticker.symbol === action.payload.symbol,
      );
      if (index !== -1) {
        state.tickers[index] = action.payload;
      }

      const topIndex = state.topTickers.findIndex(
        ticker => ticker.symbol === action.payload.symbol,
      );
      if (topIndex !== -1) {
        state.topTickers[topIndex] = action.payload;
      }
    },
  },
  extraReducers: builder => {
    builder
      // Fetch all tickers
      .addCase(fetchAllTickers.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllTickers.fulfilled, (state, action) => {
        state.loading = false;
        state.tickers = action.payload;
        state.lastUpdated = Date.now();
      })
      .addCase(fetchAllTickers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch top tickers
      .addCase(fetchTopTickers.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTopTickers.fulfilled, (state, action) => {
        state.loading = false;
        state.topTickers = action.payload;
        state.lastUpdated = Date.now();
      })
      .addCase(fetchTopTickers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Check market status
      .addCase(checkMarketStatus.fulfilled, (state, action) => {
        state.marketStatus = action.payload;
      })
      .addCase(checkMarketStatus.rejected, state => {
        state.marketStatus = false;
      });
  },
});

export const {clearError, updateTicker} = tickersSlice.actions;
export default tickersSlice.reducer;
