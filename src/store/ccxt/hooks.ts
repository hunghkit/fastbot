// CCXT Hooks
import {useCallback} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {RootState} from '../index';
import {
  fetchExchanges,
  fetchMarkets,
  fetchTickers,
  fetchBalance,
  fetchPositions,
  fetchOrders,
  fetchCurrencyDetail,
  setSelectedExchange,
  clearError,
  clearMarkets,
  clearTickers,
  clearBalance,
  clearPositions,
  clearOrders,
  clearCurrencyDetail,
} from './index';
import {
  selectExchanges,
  selectSelectedExchange,
  selectMarketsByExchange,
  selectTickersByExchange,
  selectBalanceByExchange,
  selectPositionsByExchange,
  selectOrdersByExchange,
  selectCurrencyDetailByExchange,
  selectUSDTTickers,
  selectTopTickers,
  selectTickersByVolume,
  selectExchangeInfo,
  selectLoading,
  selectError,
  selectMarketsLoading,
  selectTickersLoading,
  selectBalanceLoading,
  selectPositionsLoading,
  selectOrdersLoading,
  selectCurrencyDetailLoading,
  selectMarketsError,
  selectTickersError,
  selectBalanceError,
  selectPositionsError,
  selectOrdersError,
  selectCurrencyDetailError,
  selectTickerStats,
  selectBalanceStats,
} from './selectors';
import ccxt from 'ccxt';

const exchangeAPIKey = {
  password: '123456789',
  apiKey: 'bg_6edd4e171feec888b6521324f053d63b',
  secret: '3f49a8331b6ed50fbaf7561286e543cc31b197f4b15e2629e4d25670da5c064d',
  options: {
    market: 'swap',
    defaultType: 'swap',
  },
};

export const useCCXT = () => {
  const dispatch = useDispatch();

  // Selectors
  const exchanges = useSelector(selectExchanges);
  const selectedExchange = useSelector(selectSelectedExchange);
  const markets = useSelector(selectMarketsByExchange);
  const tickers = useSelector(selectTickersByExchange);
  const balance = useSelector(selectBalanceByExchange);
  const exchangeInfo = useSelector(selectExchangeInfo);
  const loading = useSelector(selectBalanceLoading);
  const error = useSelector(selectError);

  const loadMarkets = useCallback(
    (exchangeId: string) => {
      dispatch(fetchMarkets(exchangeId) as any);
    },
    [dispatch],
  );

  const loadTickers = useCallback(
    (exchangeId: string) => {
      dispatch(fetchTickers(exchangeId) as any);
    },
    [dispatch],
  );

  const loadBalance = useCallback(
    (params?: {
      exchangeKey: keyof typeof ccxt;
      apiKey?: string;
      secret?: string;
      password?: string;
    }) => {
      dispatch(
        fetchBalance({
          exchangeKey: 'bitget',
          ...exchangeAPIKey,
        }) as any,
      );
    },
    [dispatch],
  );

  const selectExchange = useCallback(
    (exchangeId: string) => {
      dispatch(setSelectedExchange(exchangeId));
    },
    [dispatch],
  );

  const clearAllErrors = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  const clearAllData = useCallback(() => {
    dispatch(clearMarkets());
    dispatch(clearTickers());
    dispatch(clearBalance());
    dispatch(clearPositions());
    dispatch(clearOrders());
    dispatch(clearCurrencyDetail());
  }, [dispatch]);

  return {
    // Data
    exchanges,
    selectedExchange,
    markets,
    tickers,
    balance,
    exchangeInfo,

    // Loading states
    loading,

    // Error states
    error,

    // Actions
    loadMarkets,
    loadTickers,
    loadBalance,
    selectExchange,
    clearAllErrors,
    clearAllData,
  };
};

// Markets Hook
export const useCCXTMarkets = () => {
  const dispatch = useDispatch();

  const markets = useSelector(selectMarketsByExchange);
  const loading = useSelector(selectMarketsLoading);
  const error = useSelector(selectMarketsError);
  const selectedExchange = useSelector(selectSelectedExchange);

  const loadMarkets = useCallback(
    (exchangeId: string) => {
      dispatch(fetchMarkets(exchangeId) as any);
    },
    [dispatch],
  );

  const clearMarketsData = useCallback(() => {
    dispatch(clearMarkets());
  }, [dispatch]);

  return {
    markets,
    loading,
    error,
    selectedExchange,
    loadMarkets,
    clearMarkets: clearMarketsData,
  };
};

// Tickers Hook
export const useCCXTTickers = () => {
  const dispatch = useDispatch();

  const tickers = useSelector(selectTickersByExchange);
  const usdtTickers = useSelector(selectUSDTTickers);
  const topTickers = useSelector(selectTopTickers);
  const tickersByVolume = useSelector(selectTickersByVolume);
  const tickerStats = useSelector(selectTickerStats);
  const loading = useSelector(selectTickersLoading);
  const error = useSelector(selectTickersError);
  const selectedExchange = useSelector(selectSelectedExchange);

  const loadTickers = useCallback(
    (exchangeId: string) => {
      dispatch(fetchTickers(exchangeId) as any);
    },
    [dispatch],
  );

  const clearTickersData = useCallback(() => {
    dispatch(clearTickers());
  }, [dispatch]);

  return {
    tickers,
    usdtTickers,
    topTickers,
    tickersByVolume,
    tickerStats,
    loading,
    error,
    selectedExchange,
    loadTickers,
    clearTickers: clearTickersData,
  };
};

// Balance Hook
export const useCCXTBalance = () => {
  const dispatch = useDispatch();

  const balance = useSelector(selectBalanceByExchange);
  const balanceStats = useSelector(selectBalanceStats);
  const loading = useSelector(selectBalanceLoading);
  const error = useSelector(selectBalanceError);
  const selectedExchange = useSelector(selectSelectedExchange);

  const loadBalance = useCallback(() => {
    dispatch(
      fetchBalance({
        exchangeKey: 'bitget',
        ...exchangeAPIKey,
      }) as any,
    );
  }, [dispatch]);

  const clearBalanceData = useCallback(() => {
    dispatch(clearBalance());
  }, [dispatch]);

  return {
    balance,
    balanceStats,
    loading,
    error,
    selectedExchange,
    loadBalance,
    clearBalance: clearBalanceData,
  };
};

// Exchange Selection Hook
export const useCCXTExchange = () => {
  const dispatch = useDispatch();

  const exchanges = useSelector(selectExchanges);
  const selectedExchange = useSelector(selectSelectedExchange);
  const exchangeInfo = useSelector(selectExchangeInfo);
  const loading = useSelector(selectLoading);

  const selectExchange = useCallback(
    (exchangeId: string) => {
      dispatch(setSelectedExchange(exchangeId));
    },
    [dispatch],
  );

  const loadExchanges = useCallback(() => {
    dispatch(fetchExchanges() as any);
  }, [dispatch]);

  return {
    exchanges,
    selectedExchange,
    exchangeInfo,
    loading,
    selectExchange,
    loadExchanges,
  };
};

// Search Hook
export const useCCXTSearch = () => {
  const dispatch = useDispatch();

  const searchTickers = useCallback((symbol: string) => {
    return useSelector(
      (state: RootState) =>
        state.ccxt.tickers[state.ccxt.selectedExchange || '']?.filter(ticker =>
          ticker.symbol.toLowerCase().includes(symbol.toLowerCase()),
        ) || [],
    );
  }, []);

  const searchMarkets = useCallback((symbol: string) => {
    return useSelector(
      (state: RootState) =>
        state.ccxt.markets[state.ccxt.selectedExchange || '']?.filter(market =>
          market.symbol.toLowerCase().includes(symbol.toLowerCase()),
        ) || [],
    );
  }, []);

  return {
    searchTickers,
    searchMarkets,
  };
};

// Positions Hook
export const useCCXTPositions = () => {
  const dispatch = useDispatch();

  const positions = useSelector(selectPositionsByExchange);
  const loading = useSelector(selectPositionsLoading);
  const error = useSelector(selectPositionsError);
  const selectedExchange = useSelector(selectSelectedExchange);

  const loadPositions = useCallback(() => {
    dispatch(
      fetchPositions({
        exchangeKey: 'bitget',
        ...exchangeAPIKey,
      }) as any,
    );
  }, [dispatch]);

  const clearPositionsData = useCallback(() => {
    dispatch(clearPositions());
  }, [dispatch]);

  return {
    positions,
    loading,
    error,
    selectedExchange,
    loadPositions,
    clearPositions: clearPositionsData,
  };
};

// Orders Hook
export const useCCXTOrders = () => {
  const dispatch = useDispatch();

  const orders = useSelector(selectOrdersByExchange);
  const loading = useSelector(selectOrdersLoading);
  const error = useSelector(selectOrdersError);
  const selectedExchange = useSelector(selectSelectedExchange);

  const loadOrders = useCallback(
    (symbol?: string) => {
      dispatch(
        fetchOrders({
          exchangeKey: 'bitget',
          symbol,
          ...exchangeAPIKey,
        }) as any,
      );
    },
    [dispatch],
  );

  const clearOrdersData = useCallback(() => {
    dispatch(clearOrders());
  }, [dispatch]);

  return {
    orders,
    loading,
    error,
    selectedExchange,
    loadOrders,
    clearOrders: clearOrdersData,
  };
};

// Currency Detail Hook
export const useCCXTCurrencyDetail = () => {
  const dispatch = useDispatch();

  const currencyDetail = useSelector(selectCurrencyDetailByExchange);
  const loading = useSelector(selectCurrencyDetailLoading);
  const error = useSelector(selectCurrencyDetailError);
  const selectedExchange = useSelector(selectSelectedExchange);

  const loadCurrencyDetail = useCallback(
    (symbol?: string) => {
      dispatch(
        fetchCurrencyDetail({
          exchangeKey: 'bitget',
          symbol,
        }) as any,
      );
    },
    [dispatch],
  );

  const clearCurrencyDetailData = useCallback(() => {
    dispatch(clearCurrencyDetail());
  }, [dispatch]);

  return {
    currencyDetail,
    loading,
    error,
    selectedExchange,
    loadCurrencyDetail,
    clearCurrencyDetail: clearCurrencyDetailData,
  };
};

// Auto-refresh Hook
export const useCCXTAutoRefresh = (interval: number = 30000) => {
  const dispatch = useDispatch();
  const selectedExchange = useSelector(selectSelectedExchange);
  const tickersLoading = useSelector(selectTickersLoading);
  const balanceLoading = useSelector(selectBalanceLoading);

  const refreshData = useCallback(() => {
    if (selectedExchange && !tickersLoading && !balanceLoading) {
      dispatch(fetchTickers(selectedExchange) as any);
      // Note: Balance requires API keys, so we skip it in auto-refresh
    }
  }, [dispatch, selectedExchange, tickersLoading, balanceLoading]);

  return {
    refreshData,
  };
};
