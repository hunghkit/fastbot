import {useCallback} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {
  validateExchangeCredentials,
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
} from '../store/exchange';
import {
  selectExchanges,
  selectSelectedExchange,
  selectSelectedExchangeId,
  selectActiveExchanges,
  selectIsValidating,
  selectValidationError,
  selectHasExchanges,
  selectHasActiveExchanges,
  selectExchangeCredentials,
  selectConnectionStatus,
  selectExchangeStats,
  selectDefaultExchange,
  selectTopExchangesByVolume,
  selectTopExchangesByTrades,
  selectRecentlyUsedExchanges,
} from '../store/exchange/selectors';

export const useExchangeConnection = () => {
  const dispatch = useDispatch();

  // Use selectors for better performance
  const exchanges = useSelector(selectExchanges);
  const selectedExchange = useSelector(selectSelectedExchange);
  const selectedExchangeId = useSelector(selectSelectedExchangeId);
  const activeExchanges = useSelector(selectActiveExchanges);
  const isValidating = useSelector(selectIsValidating);
  const validationError = useSelector(selectValidationError);
  const hasExchanges = useSelector(selectHasExchanges);
  const hasActiveExchanges = useSelector(selectHasActiveExchanges);
  const credentials = useSelector(selectExchangeCredentials);
  const connectionStatus = useSelector(selectConnectionStatus);
  const stats = useSelector(selectExchangeStats);
  const defaultExchange = useSelector(selectDefaultExchange);
  const topExchangesByVolume = useSelector(selectTopExchangesByVolume);
  const topExchangesByTrades = useSelector(selectTopExchangesByTrades);
  const recentlyUsedExchanges = useSelector(selectRecentlyUsedExchanges);

  const connectExchange = useCallback(
    async ({
      exchangeKey,
      apiKey,
      apiSecretKey,
      password,
      isDefault,
    }: {
      exchangeKey: string;
      apiKey: string;
      apiSecretKey: string;
      password: string;
      isDefault?: boolean;
    }) => {
      try {
        const validationResult = await (dispatch as any)(
          validateExchangeCredentials({
            exchangeKey,
            apiKey,
            apiSecretKey,
            password,
            isDefault,
          }),
        ).unwrap();

        return {
          success: true,
          data: validationResult,
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.message,
        };
      }
    },
    [dispatch],
  );

  const disconnectExchange = useCallback(
    (exchangeId: string) => {
      dispatch(removeExchange(exchangeId));
    },
    [dispatch],
  );

  const selectExchangeConnection = useCallback(
    (exchangeId: string) => {
      dispatch(selectExchange(exchangeId));
    },
    [dispatch],
  );

  const clearError = useCallback(() => {
    dispatch(clearValidationError());
  }, [dispatch]);

  const clearAll = useCallback(() => {
    dispatch(clearAllExchanges());
  }, [dispatch]);

  const setDefaultExchangeConnection = useCallback(
    (exchangeId: string) => {
      dispatch(setDefaultExchange(exchangeId));
    },
    [dispatch],
  );

  const updateStats = useCallback(
    (exchangeId: string, trades?: number, volume?: number) => {
      dispatch(updateExchangeStats({exchangeId, trades, volume}));
    },
    [dispatch],
  );

  const syncAllExchanges = useCallback(() => {
    dispatch(syncExchanges());
  }, [dispatch]);

  const toggleAutoReconnect = useCallback(
    (enabled: boolean) => {
      dispatch(setAutoReconnect(enabled));
    },
    [dispatch],
  );

  return {
    // State
    exchanges,
    selectedExchange,
    selectedExchangeId,
    activeExchanges,
    isValidating,
    validationError,
    hasExchanges,
    hasActiveExchanges,
    credentials,
    connectionStatus,
    stats,
    defaultExchange,
    topExchangesByVolume,
    topExchangesByTrades,
    recentlyUsedExchanges,

    // Actions
    connectExchange,
    disconnectExchange,
    selectExchange: selectExchangeConnection,
    clearError,
    clearAll,
    setDefaultExchange: setDefaultExchangeConnection,
    updateStats,
    syncAllExchanges,
    toggleAutoReconnect,
  };
};
