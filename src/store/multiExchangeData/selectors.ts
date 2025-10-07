import {createSelector} from 'reselect';
import {RootState} from '../index';

// Basic selectors
export const selectMultiExchangeDataState = (state: RootState) =>
  state.multiExchangeData;

export const selectMultiExchangeBalances = createSelector(
  [selectMultiExchangeDataState],
  state => state.balances,
);

export const selectMultiExchangePositions = createSelector(
  [selectMultiExchangeDataState],
  state => state.positions,
);

export const selectMultiExchangeOrders = createSelector(
  [selectMultiExchangeDataState],
  state => state.orders,
);

export const selectMultiExchangeLoading = createSelector(
  [selectMultiExchangeDataState],
  state => ({
    balanceLoading: state.balanceLoading,
    positionsLoading: state.positionsLoading,
    ordersLoading: state.ordersLoading,
    allDataLoading: state.allDataLoading,
  }),
);

export const selectMultiExchangeErrors = createSelector(
  [selectMultiExchangeDataState],
  state => ({
    balanceErrors: state.balanceErrors,
    positionsErrors: state.positionsErrors,
    ordersErrors: state.ordersErrors,
    allDataError: state.allDataError,
  }),
);

// Exchange-specific selectors
export const selectBalanceByExchangeKey = createSelector(
  [
    selectMultiExchangeBalances,
    (_: RootState, exchangeKey: string) => exchangeKey,
  ],
  (balances, exchangeKey) => balances[exchangeKey] || {},
);

export const selectPositionsByExchangeKey = createSelector(
  [
    selectMultiExchangePositions,
    (_: RootState, exchangeKey: string) => exchangeKey,
  ],
  (positions, exchangeKey) => positions[exchangeKey] || [],
);

export const selectOrdersByExchangeKey = createSelector(
  [
    selectMultiExchangeOrders,
    (_: RootState, exchangeKey: string) => exchangeKey,
  ],
  (orders, exchangeKey) => orders[exchangeKey] || [],
);

export const selectLoadingByExchangeKey = createSelector(
  [
    selectMultiExchangeLoading,
    (_: RootState, exchangeKey: string) => exchangeKey,
  ],
  (loading, exchangeKey) => ({
    balanceLoading: loading.balanceLoading[exchangeKey] || false,
    positionsLoading: loading.positionsLoading[exchangeKey] || false,
    ordersLoading: loading.ordersLoading[exchangeKey] || false,
  }),
);

export const selectErrorsByExchangeKey = createSelector(
  [
    selectMultiExchangeErrors,
    (_: RootState, exchangeKey: string) => exchangeKey,
  ],
  (errors, exchangeKey) => ({
    balanceError: errors.balanceErrors[exchangeKey] || null,
    positionsError: errors.positionsErrors[exchangeKey] || null,
    ordersError: errors.ordersErrors[exchangeKey] || null,
  }),
);

// Aggregated data selectors
export const selectTotalBalance = createSelector(
  [selectMultiExchangeDataState],
  state => state.totalBalance,
);

export const selectTotalPositions = createSelector(
  [selectMultiExchangeDataState],
  state => state.totalPositions,
);

export const selectTotalOrders = createSelector(
  [selectMultiExchangeDataState],
  state => state.totalOrders,
);

export const selectAllPositions = createSelector(
  [selectMultiExchangePositions],
  positions => {
    const allPositions: any[] = [];
    Object.entries(positions).forEach(([exchangeKey, exchangePositions]) => {
      exchangePositions.forEach(position => {
        allPositions.push({
          ...position,
          exchangeKey,
        });
      });
    });
    return allPositions;
  },
);

export const selectAllOrders = createSelector(
  [selectMultiExchangeOrders],
  orders => {
    const allOrders: any[] = [];
    Object.entries(orders).forEach(([exchangeKey, exchangeOrders]) => {
      exchangeOrders.forEach(order => {
        allOrders.push({
          ...order,
          exchangeKey,
        });
      });
    });
    return allOrders;
  },
);

// Statistics selectors
export const selectExchangeDataStats = createSelector(
  [
    selectMultiExchangeBalances,
    selectMultiExchangePositions,
    selectMultiExchangeOrders,
  ],
  (balances, positions, orders) => {
    const exchangeKeys = Object.keys(balances);

    return {
      totalExchanges: exchangeKeys.length,
      exchangesWithBalance: Object.keys(balances).length,
      exchangesWithPositions: Object.keys(positions).length,
      exchangesWithOrders: Object.keys(orders).length,
      totalPositions: Object.values(positions).reduce(
        (total, pos) => total + pos.length,
        0,
      ),
      totalOrders: Object.values(orders).reduce(
        (total, ord) => total + ord.length,
        0,
      ),
      exchangeKeys,
    };
  },
);

// Currency-specific selectors
export const selectBalanceByCurrency = createSelector(
  [selectMultiExchangeBalances, (_: RootState, currency: string) => currency],
  (balances, currency) => {
    const currencyBalances: {[exchangeKey: string]: number} = {};

    Object.entries(balances).forEach(([exchangeKey, exchangeBalance]) => {
      if (exchangeBalance[currency]) {
        currencyBalances[exchangeKey] = exchangeBalance[currency].total;
      }
    });

    return currencyBalances;
  },
);

export const selectTotalBalanceByCurrency = createSelector(
  [selectBalanceByCurrency],
  currencyBalances => {
    return Object.values(currencyBalances).reduce(
      (total, balance) => total + balance,
      0,
    );
  },
);

// Performance selectors
export const selectTopExchangesByBalance = createSelector(
  [selectMultiExchangeBalances],
  balances => {
    const exchangeBalances: {exchangeKey: string; totalUSDT: number}[] = [];

    Object.entries(balances).forEach(([exchangeKey, exchangeBalance]) => {
      const usdtBalance = exchangeBalance.USDT?.total || 0;
      exchangeBalances.push({
        exchangeKey,
        totalUSDT: usdtBalance,
      });
    });

    return exchangeBalances
      .sort((a, b) => b.totalUSDT - a.totalUSDT)
      .slice(0, 5);
  },
);

export const selectTopExchangesByPositions = createSelector(
  [selectMultiExchangePositions],
  positions => {
    const exchangePositions: {exchangeKey: string; count: number}[] = [];

    Object.entries(positions).forEach(([exchangeKey, exchangePositions]) => {
      exchangePositions.push({
        exchangeKey,
        count: exchangePositions.length,
      });
    });

    return exchangePositions.sort((a, b) => b.count - a.count).slice(0, 5);
  },
);

// Status selectors
export const selectExchangeDataStatus = createSelector(
  [selectMultiExchangeLoading, selectMultiExchangeErrors],
  (loading, errors) => {
    const hasAnyLoading =
      Object.values(loading.balanceLoading).some(Boolean) ||
      Object.values(loading.positionsLoading).some(Boolean) ||
      Object.values(loading.ordersLoading).some(Boolean) ||
      loading.allDataLoading;

    const hasAnyErrors =
      Object.values(errors.balanceErrors).some(Boolean) ||
      Object.values(errors.positionsErrors).some(Boolean) ||
      Object.values(errors.ordersErrors).some(Boolean) ||
      Boolean(errors.allDataError);

    return {
      hasAnyLoading,
      hasAnyErrors,
      status: hasAnyLoading ? 'loading' : hasAnyErrors ? 'error' : 'success',
    };
  },
);
