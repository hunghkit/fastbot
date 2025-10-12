import {useCallback} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {RootState} from '../index';
import {
  addLog,
  addLogs,
  clearBotLogs,
  clearAllLogs,
  setLoading,
  setError,
  clearError,
  BotLog,
} from './index';

// Hook to get bot logs
export const useBotLogs = (botId?: string) => {
  const logs = useSelector((state: RootState) => {
    if (botId) {
      return state.botLogs.logs.filter(log => log.botId === botId);
    }
    return state.botLogs.logs;
  });

  const isLoading = useSelector((state: RootState) => state.botLogs.isLoading);
  const error = useSelector((state: RootState) => state.botLogs.error);

  return {
    logs,
    isLoading,
    error,
  };
};

// Hook to manage bot logs
export const useBotLogsManagement = () => {
  const dispatch = useDispatch();

  const addLogAction = useCallback(
    (log: Omit<BotLog, 'id' | 'timestamp'>) => {
      dispatch(addLog(log));
    },
    [dispatch],
  );

  const addLogsAction = useCallback(
    (logs: Omit<BotLog, 'id' | 'timestamp'>[]) => {
      dispatch(addLogs(logs));
    },
    [dispatch],
  );

  const clearBotLogsAction = useCallback(
    (botId: string) => {
      dispatch(clearBotLogs(botId));
    },
    [dispatch],
  );

  const clearAllLogsAction = useCallback(() => {
    dispatch(clearAllLogs());
  }, [dispatch]);

  const setLoadingAction = useCallback(
    (loading: boolean) => {
      dispatch(setLoading(loading));
    },
    [dispatch],
  );

  const setErrorAction = useCallback(
    (error: string | null) => {
      dispatch(setError(error));
    },
    [dispatch],
  );

  const clearErrorAction = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  return {
    addLog: addLogAction,
    addLogs: addLogsAction,
    clearBotLogs: clearBotLogsAction,
    clearAllLogs: clearAllLogsAction,
    setLoading: setLoadingAction,
    setError: setErrorAction,
    clearError: clearErrorAction,
  };
};

// Helper functions for common log types
export const useBotLogging = (botId: string) => {
  const {addLog} = useBotLogsManagement();

  const logAnalysis = useCallback(
    (message: string, data?: any, details?: string) => {
      addLog({
        botId,
        level: 'info',
        category: 'analysis',
        message,
        data,
        details,
      });
    },
    [botId, addLog],
  );

  const logCalculation = useCallback(
    (message: string, data?: any, details?: string) => {
      addLog({
        botId,
        level: 'info',
        category: 'calculation',
        message,
        data,
        details,
      });
    },
    [botId, addLog],
  );

  const logTrade = useCallback(
    (message: string, data?: any, details?: string) => {
      addLog({
        botId,
        level: 'success',
        category: 'trade',
        message,
        data,
        details,
      });
    },
    [botId, addLog],
  );

  const logSystem = useCallback(
    (message: string, data?: any, details?: string) => {
      addLog({
        botId,
        level: 'info',
        category: 'system',
        message,
        data,
        details,
      });
    },
    [botId, addLog],
  );

  const logStrategy = useCallback(
    (message: string, data?: any, details?: string) => {
      addLog({
        botId,
        level: 'info',
        category: 'strategy',
        message,
        data,
        details,
      });
    },
    [botId, addLog],
  );

  const logWarning = useCallback(
    (message: string, data?: any, details?: string) => {
      addLog({
        botId,
        level: 'warning',
        category: 'system',
        message,
        data,
        details,
      });
    },
    [botId, addLog],
  );

  const logError = useCallback(
    (message: string, data?: any, details?: string) => {
      addLog({
        botId,
        level: 'error',
        category: 'system',
        message,
        data,
        details,
      });
    },
    [botId, addLog],
  );

  return {
    logAnalysis,
    logCalculation,
    logTrade,
    logSystem,
    logStrategy,
    logWarning,
    logError,
  };
};
