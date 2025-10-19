import {useSelector, useDispatch} from 'react-redux';
import {useCallback, useMemo} from 'react';
import {RootState} from '../index';
import {
  setMasterSettings,
  updateMasterSettings,
  setSymbolSettings,
  updateSymbolSettings,
  removeSymbolSettings,
  startScan,
  stopScan,
  updateScanProgress,
  addLog,
  clearLogs,
  setError,
  initializeFromMasterBot,
  ScanSettings,
  ScanLog,
} from './index';

// Master Settings Hooks
export const useMasterScanSettings = () => {
  const masterSettings = useSelector(
    (state: RootState) => state.scan.masterSettings,
  );
  const dispatch = useDispatch();

  const setSettings = (settings: ScanSettings) => {
    dispatch(setMasterSettings(settings));
  };

  const updateSettings = (settings: Partial<ScanSettings>) => {
    dispatch(updateMasterSettings(settings));
  };

  const initializeFromBot = (masterBotSettings: any) => {
    dispatch(initializeFromMasterBot(masterBotSettings));
  };

  return {
    masterSettings,
    setSettings,
    updateSettings,
    initializeFromBot,
  };
};

// Symbol Settings Hooks
export const useSymbolScanSettings = (symbol?: string) => {
  const masterSettings = useSelector(
    (state: RootState) => state.scan.masterSettings,
  );
  const symbolSettings = useSelector(
    (state: RootState) => state.scan.symbolSettings,
  );
  const dispatch = useDispatch();

  const getEffectiveSettings = useCallback(
    (targetSymbol: string): ScanSettings => {
      const master = masterSettings || {
        scanInterval: 5,
        autoScan: true,
        scanAllPairs: true,
        timeframe: '1h',
        emaPeriods: [21, 50, 89, 200],
        rsiPeriod: 14,
        rsiOverbought: 70,
        rsiOversold: 30,
        adxPeriod: 14,
        adxThreshold: 25,
        minVolume: 1000000,
        priceChangeThreshold: 5,
        breakoutThreshold: 2,
        whitelist: ['BTCUSDT', 'ETHUSDT', 'ADAUSDT'],
        blacklist: ['DOGEUSDT'],
        minVolume: 100000000,
        enableNotifications: true,
        telegramAlerts: false,
        discordAlerts: false,
      };

      const symbol = symbolSettings[targetSymbol];
      return symbol ? {...master, ...symbol} : master;
    },
    [masterSettings, symbolSettings],
  );

  const setSettings = (targetSymbol: string, settings: ScanSettings) => {
    dispatch(setSymbolSettings({symbol: targetSymbol, settings}));
  };

  const updateSettings = (
    targetSymbol: string,
    settings: Partial<ScanSettings>,
  ) => {
    dispatch(updateSymbolSettings({symbol: targetSymbol, settings}));
  };

  const removeSettings = (targetSymbol: string) => {
    dispatch(removeSymbolSettings(targetSymbol));
  };

  const effectiveSettings = useMemo(() => {
    return symbol ? getEffectiveSettings(symbol) : null;
  }, [symbol, getEffectiveSettings]);

  return {
    effectiveSettings,
    symbolSettings: symbol ? symbolSettings[symbol] : null,
    getEffectiveSettings,
    setSettings,
    updateSettings,
    removeSettings,
  };
};

// Scan Control Hooks
export const useScanControl = () => {
  const isScanning = useSelector((state: RootState) => state.scan.isScanning);
  const scanProgress = useSelector(
    (state: RootState) => state.scan.scanProgress,
  );
  const currentScanningSymbol = useSelector(
    (state: RootState) => state.scan.currentScanningSymbol,
  );
  const dispatch = useDispatch();

  const startScanning = () => {
    dispatch(startScan());
  };

  const stopScanning = () => {
    dispatch(stopScan());
  };

  const updateProgress = (progress: number, currentSymbol?: string) => {
    dispatch(updateScanProgress({progress, currentSymbol}));
  };

  return {
    isScanning,
    scanProgress,
    currentScanningSymbol,
    startScanning,
    stopScanning,
    updateProgress,
  };
};

// Scan Logs Hooks
export const useScanLogs = () => {
  const logs = useSelector((state: RootState) => state.scan.logs);
  const dispatch = useDispatch();

  const addLogEntry = (log: Omit<ScanLog, 'id' | 'timestamp'>) => {
    dispatch(addLog(log));
  };

  const clearAllLogs = () => {
    dispatch(clearLogs());
  };

  const addInfoLog = (message: string, symbol?: string, details?: string) => {
    addLogEntry({type: 'info', message, symbol, details});
  };

  const addSuccessLog = (
    message: string,
    symbol?: string,
    details?: string,
  ) => {
    addLogEntry({type: 'success', message, symbol, details});
  };

  const addWarningLog = (
    message: string,
    symbol?: string,
    details?: string,
  ) => {
    addLogEntry({type: 'warning', message, symbol, details});
  };

  const addErrorLog = (message: string, symbol?: string, details?: string) => {
    addLogEntry({type: 'error', message, symbol, details});
  };

  return {
    logs,
    addLogEntry,
    clearAllLogs,
    addInfoLog,
    addSuccessLog,
    addWarningLog,
    addErrorLog,
  };
};

// Error Hooks
export const useScanError = () => {
  const error = useSelector((state: RootState) => state.scan.error);
  const dispatch = useDispatch();

  const setErrorAction = (errorMessage: string | null) => {
    dispatch(setError(errorMessage));
  };

  const clearError = () => {
    dispatch(setError(null));
  };

  return {
    error,
    setError: setErrorAction,
    clearError,
  };
};
