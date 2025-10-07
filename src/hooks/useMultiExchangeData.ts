import {useCallback} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {
  fetchBalanceByExchangeKey,
  fetchPositionsByExchangeKey,
  fetchOrdersByExchangeKey,
  fetchAllExchangeData,
} from '../services/multiExchangeDataService';
import {
  clearExchangeData,
  clearAllData,
  clearErrors,
  clearAllErrors,
} from '../store/multiExchangeData';
import {
  selectMultiExchangeBalances,
  selectMultiExchangePositions,
  selectMultiExchangeOrders,
  selectMultiExchangeLoading,
  selectMultiExchangeErrors,
  selectBalanceByExchangeKey,
  selectPositionsByExchangeKey,
  selectOrdersByExchangeKey,
  selectLoadingByExchangeKey,
  selectErrorsByExchangeKey,
  selectTotalBalance,
  selectTotalPositions,
  selectTotalOrders,
  selectAllPositions,
  selectAllOrders,
  selectExchangeDataStats,
  selectBalanceByCurrency,
  selectTotalBalanceByCurrency,
  selectTopExchangesByBalance,
  selectTopExchangesByPositions,
  selectExchangeDataStatus,
} from '../store/multiExchangeData/selectors';
import {
  selectExchanges,
  selectActiveExchanges,
} from '../store/exchange/selectors';

export const useMultiExchangeData = () => {
  const dispatch = useDispatch();

  // Basic selectors
  const balances = useSelector(selectMultiExchangeBalances);
  const positions = useSelector(selectMultiExchangePositions);
  const orders = useSelector(selectMultiExchangeOrders);
  const loading = useSelector(selectMultiExchangeLoading);
  const errors = useSelector(selectMultiExchangeErrors);
  const totalBalance = useSelector(selectTotalBalance);
  const totalPositions = useSelector(selectTotalPositions);
  const totalOrders = useSelector(selectTotalOrders);
  const allPositions = useSelector(selectAllPositions);
  const allOrders = useSelector(selectAllOrders);
  const stats = useSelector(selectExchangeDataStats);
  const status = useSelector(selectExchangeDataStatus);

  // Exchange data
  const exchanges = useSelector(selectExchanges);
  const activeExchanges = useSelector(selectActiveExchanges);

  // Actions
  const fetchBalance = useCallback(
    (exchangeKey: string, exchangeId: string) => {
      dispatch(fetchBalanceByExchangeKey({exchangeKey, exchangeId}));
    },
    [dispatch],
  );

  const fetchPositions = useCallback(
    (exchangeKey: string, exchangeId: string) => {
      dispatch(fetchPositionsByExchangeKey({exchangeKey, exchangeId}));
    },
    [dispatch],
  );

  const fetchOrders = useCallback(
    (exchangeKey: string, exchangeId: string, symbol?: string) => {
      dispatch(fetchOrdersByExchangeKey({exchangeKey, exchangeId, symbol}));
    },
    [dispatch],
  );

  const fetchAllData = useCallback(() => {
    dispatch(fetchAllExchangeData());
  }, [dispatch]);

  const clearExchange = useCallback(
    (exchangeKey: string) => {
      dispatch(clearExchangeData(exchangeKey));
    },
    [dispatch],
  );

  const clearAll = useCallback(() => {
    dispatch(clearAllData());
  }, [dispatch]);

  const clearExchangeErrors = useCallback(
    (exchangeKey: string) => {
      dispatch(clearErrors(exchangeKey));
    },
    [dispatch],
  );

  const clearAllErrorsAction = useCallback(() => {
    dispatch(clearAllErrors());
  }, [dispatch]);

  return {
    // Data
    balances,
    positions,
    orders,
    totalBalance,
    totalPositions,
    totalOrders,
    allPositions,
    allOrders,
    stats,
    status,

    // Loading states
    loading,

    // Error states
    errors,

    // Exchange info
    exchanges,
    activeExchanges,

    // Actions
    fetchBalance,
    fetchPositions,
    fetchOrders,
    fetchAllData,
    clearExchange,
    clearAll,
    clearExchangeErrors,
    clearAllErrors: clearAllErrorsAction,
  };
};

export const useExchangeDataByKey = (exchangeKey: string) => {
  const dispatch = useDispatch();

  // Exchange-specific selectors
  const balance = useSelector((state: any) =>
    selectBalanceByExchangeKey(state, exchangeKey),
  );
  const positions = useSelector((state: any) =>
    selectPositionsByExchangeKey(state, exchangeKey),
  );
  const orders = useSelector((state: any) =>
    selectOrdersByExchangeKey(state, exchangeKey),
  );
  const loading = useSelector((state: any) =>
    selectLoadingByExchangeKey(state, exchangeKey),
  );
  const errors = useSelector((state: any) =>
    selectErrorsByExchangeKey(state, exchangeKey),
  );

  // Actions
  const fetchBalance = useCallback(
    (exchangeId: string) => {
      dispatch(fetchBalanceByExchangeKey({exchangeKey, exchangeId}));
    },
    [dispatch, exchangeKey],
  );

  const fetchPositions = useCallback(
    (exchangeId: string) => {
      dispatch(fetchPositionsByExchangeKey({exchangeKey, exchangeId}));
    },
    [dispatch, exchangeKey],
  );

  const fetchOrders = useCallback(
    (exchangeId: string, symbol?: string) => {
      dispatch(fetchOrdersByExchangeKey({exchangeKey, exchangeId, symbol}));
    },
    [dispatch, exchangeKey],
  );

  const clearData = useCallback(() => {
    dispatch(clearExchangeData(exchangeKey));
  }, [dispatch, exchangeKey]);

  const clearErrorsAction = useCallback(() => {
    dispatch(clearErrors(exchangeKey));
  }, [dispatch, exchangeKey]);

  return {
    // Data
    balance,
    positions,
    orders,

    // Loading states
    loading,

    // Error states
    errors,

    // Actions
    fetchBalance,
    fetchPositions,
    fetchOrders,
    clearData,
    clearErrors: clearErrorsAction,
  };
};

export const useCurrencyBalance = (currency: string) => {
  const currencyBalances = useSelector((state: any) =>
    selectBalanceByCurrency(state, currency),
  );
  const totalBalance = useSelector((state: any) =>
    selectTotalBalanceByCurrency(state, currency),
  );

  return {
    currencyBalances,
    totalBalance,
  };
};

export const useExchangePerformance = () => {
  const topExchangesByBalance = useSelector(selectTopExchangesByBalance);
  const topExchangesByPositions = useSelector(selectTopExchangesByPositions);

  return {
    topExchangesByBalance,
    topExchangesByPositions,
  };
};
