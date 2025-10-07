import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {
  fetchBalanceByExchangeKey,
  fetchPositionsByExchangeKey,
  fetchOrdersByExchangeKey,
  fetchAllExchangeData,
  MultiExchangeBalance,
  MultiExchangePosition,
  MultiExchangeOrder,
} from '../../services/multiExchangeDataService';

export interface MultiExchangeDataState {
  // Data by exchange key
  balances: MultiExchangeBalance;
  positions: MultiExchangePosition;
  orders: MultiExchangeOrder;

  // Loading states
  balanceLoading: {[exchangeKey: string]: boolean};
  positionsLoading: {[exchangeKey: string]: boolean};
  ordersLoading: {[exchangeKey: string]: boolean};
  allDataLoading: boolean;

  // Error states
  balanceErrors: {[exchangeKey: string]: string | null};
  positionsErrors: {[exchangeKey: string]: string | null};
  ordersErrors: {[exchangeKey: string]: string | null};
  allDataError: string | null;

  // Metadata
  lastFetchTimes: {[exchangeKey: string]: number};
  lastAllDataFetch: number | null;

  // Statistics
  totalBalance: {[currency: string]: number};
  totalPositions: number;
  totalOrders: number;
}

const initialState: MultiExchangeDataState = {
  balances: {},
  positions: {},
  orders: {},

  balanceLoading: {},
  positionsLoading: {},
  ordersLoading: {},
  allDataLoading: false,

  balanceErrors: {},
  positionsErrors: {},
  ordersErrors: {},
  allDataError: null,

  lastFetchTimes: {},
  lastAllDataFetch: null,

  totalBalance: {},
  totalPositions: 0,
  totalOrders: 0,
};

const multiExchangeDataSlice = createSlice({
  name: 'multiExchangeData',
  initialState,
  reducers: {
    clearExchangeData: (state, action: PayloadAction<string>) => {
      const exchangeKey = action.payload;
      delete state.balances[exchangeKey];
      delete state.positions[exchangeKey];
      delete state.orders[exchangeKey];
      delete state.balanceLoading[exchangeKey];
      delete state.positionsLoading[exchangeKey];
      delete state.ordersLoading[exchangeKey];
      delete state.balanceErrors[exchangeKey];
      delete state.positionsErrors[exchangeKey];
      delete state.ordersErrors[exchangeKey];
      delete state.lastFetchTimes[exchangeKey];
    },

    clearAllData: state => {
      state.balances = {};
      state.positions = {};
      state.orders = {};
      state.balanceLoading = {};
      state.positionsLoading = {};
      state.ordersLoading = {};
      state.balanceErrors = {};
      state.positionsErrors = {};
      state.ordersErrors = {};
      state.lastFetchTimes = {};
      state.lastAllDataFetch = null;
      state.totalBalance = {};
      state.totalPositions = 0;
      state.totalOrders = 0;
    },

    clearErrors: (state, action: PayloadAction<string>) => {
      const exchangeKey = action.payload;
      state.balanceErrors[exchangeKey] = null;
      state.positionsErrors[exchangeKey] = null;
      state.ordersErrors[exchangeKey] = null;
    },

    clearAllErrors: state => {
      state.balanceErrors = {};
      state.positionsErrors = {};
      state.ordersErrors = {};
      state.allDataError = null;
    },

    updateTotalBalance: state => {
      const totalBalance: {[currency: string]: number} = {};

      Object.values(state.balances).forEach(exchangeBalance => {
        Object.entries(exchangeBalance).forEach(([currency, balance]) => {
          if (!totalBalance[currency]) {
            totalBalance[currency] = 0;
          }
          totalBalance[currency] += balance.total;
        });
      });

      state.totalBalance = totalBalance;
    },

    updateTotalPositions: state => {
      state.totalPositions = Object.values(state.positions).reduce(
        (total, exchangePositions) => total + exchangePositions.length,
        0,
      );
    },

    updateTotalOrders: state => {
      state.totalOrders = Object.values(state.orders).reduce(
        (total, exchangeOrders) => total + exchangeOrders.length,
        0,
      );
    },
  },

  extraReducers: builder => {
    // Fetch Balance by Exchange Key
    builder
      .addCase(fetchBalanceByExchangeKey.pending, (state, action) => {
        const exchangeKey = action.meta.arg.exchangeKey;
        state.balanceLoading[exchangeKey] = true;
        state.balanceErrors[exchangeKey] = null;
      })
      .addCase(fetchBalanceByExchangeKey.fulfilled, (state, action) => {
        const {exchangeKey, balance, timestamp} = action.payload;
        state.balances[exchangeKey] = balance;
        state.balanceLoading[exchangeKey] = false;
        state.balanceErrors[exchangeKey] = null;
        state.lastFetchTimes[exchangeKey] = timestamp;
      })
      .addCase(fetchBalanceByExchangeKey.rejected, (state, action) => {
        const exchangeKey = action.meta.arg.exchangeKey;
        state.balanceLoading[exchangeKey] = false;
        state.balanceErrors[exchangeKey] =
          action.payload?.error || 'Failed to fetch balance';
      });

    // Fetch Positions by Exchange Key
    builder
      .addCase(fetchPositionsByExchangeKey.pending, (state, action) => {
        const exchangeKey = action.meta.arg.exchangeKey;
        state.positionsLoading[exchangeKey] = true;
        state.positionsErrors[exchangeKey] = null;
      })
      .addCase(fetchPositionsByExchangeKey.fulfilled, (state, action) => {
        const {exchangeKey, positions, timestamp} = action.payload;
        state.positions[exchangeKey] = positions;
        state.positionsLoading[exchangeKey] = false;
        state.positionsErrors[exchangeKey] = null;
        state.lastFetchTimes[exchangeKey] = timestamp;
      })
      .addCase(fetchPositionsByExchangeKey.rejected, (state, action) => {
        const exchangeKey = action.meta.arg.exchangeKey;
        state.positionsLoading[exchangeKey] = false;
        state.positionsErrors[exchangeKey] =
          action.payload?.error || 'Failed to fetch positions';
      });

    // Fetch Orders by Exchange Key
    builder
      .addCase(fetchOrdersByExchangeKey.pending, (state, action) => {
        const exchangeKey = action.meta.arg.exchangeKey;
        state.ordersLoading[exchangeKey] = true;
        state.ordersErrors[exchangeKey] = null;
      })
      .addCase(fetchOrdersByExchangeKey.fulfilled, (state, action) => {
        const {exchangeKey, orders, timestamp} = action.payload;
        state.orders[exchangeKey] = orders;
        state.ordersLoading[exchangeKey] = false;
        state.ordersErrors[exchangeKey] = null;
        state.lastFetchTimes[exchangeKey] = timestamp;
      })
      .addCase(fetchOrdersByExchangeKey.rejected, (state, action) => {
        const exchangeKey = action.meta.arg.exchangeKey;
        state.ordersLoading[exchangeKey] = false;
        state.ordersErrors[exchangeKey] =
          action.payload?.error || 'Failed to fetch orders';
      });

    // Fetch All Exchange Data
    builder
      .addCase(fetchAllExchangeData.pending, state => {
        state.allDataLoading = true;
        state.allDataError = null;
      })
      .addCase(fetchAllExchangeData.fulfilled, (state, action) => {
        const {balances, positions, orders, timestamp} = action.payload;
        state.balances = balances;
        state.positions = positions;
        state.orders = orders;
        state.allDataLoading = false;
        state.allDataError = null;
        state.lastAllDataFetch = timestamp;

        // Update totals
        multiExchangeDataSlice.caseReducers.updateTotalBalance(state);
        multiExchangeDataSlice.caseReducers.updateTotalPositions(state);
        multiExchangeDataSlice.caseReducers.updateTotalOrders(state);
      })
      .addCase(fetchAllExchangeData.rejected, (state, action) => {
        state.allDataLoading = false;
        state.allDataError = action.payload as string;
      });
  },
});

export const {
  clearExchangeData,
  clearAllData,
  clearErrors,
  clearAllErrors,
  updateTotalBalance,
  updateTotalPositions,
  updateTotalOrders,
} = multiExchangeDataSlice.actions;

export default multiExchangeDataSlice.reducer;
