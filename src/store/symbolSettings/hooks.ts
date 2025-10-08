import {useCallback, useEffect} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {
  loadSymbolSettings,
  saveSymbolSettings,
  resetSymbolSettings,
  updateSymbolSetting,
  clearSymbolSettings,
  clearSymbolErrors,
} from './index';
import {
  selectSymbolSettings,
  selectSymbolSettingsLoading,
  selectSymbolSettingsError,
  selectSymbolIsCustomized,
  selectSymbolLastUpdated,
  selectCustomizedSymbols,
  selectSymbolsWithCustomSettings,
  selectSymbolSettingsStats,
  selectSymbolSettingsValidation,
} from './selectors';
import {SymbolSettings} from './index';

export const useSymbolSettings = (symbol: string) => {
  const dispatch = useDispatch();

  const settings = useSelector((state: any) =>
    selectSymbolSettings(state, symbol),
  );
  const loading = useSelector((state: any) =>
    selectSymbolSettingsLoading(state, symbol),
  );
  const error = useSelector((state: any) =>
    selectSymbolSettingsError(state, symbol),
  );
  const isCustomized = useSelector((state: any) =>
    selectSymbolIsCustomized(state, symbol),
  );
  const lastUpdated = useSelector((state: any) =>
    selectSymbolLastUpdated(state, symbol),
  );
  const validation = useSelector((state: any) =>
    selectSymbolSettingsValidation(state, symbol),
  );

  const loadSettings = useCallback(() => {
    dispatch(loadSymbolSettings(symbol) as any);
  }, [dispatch, symbol]);

  const saveSettings = useCallback(
    (settingsToSave: Partial<SymbolSettings>) => {
      dispatch(saveSymbolSettings({symbol, settings: settingsToSave}) as any);
    },
    [dispatch, symbol],
  );

  const resetSettings = useCallback(() => {
    dispatch(resetSymbolSettings(symbol) as any);
  }, [dispatch, symbol]);

  const updateSetting = useCallback(
    (key: keyof SymbolSettings, value: any) => {
      dispatch(updateSymbolSetting({symbol, key, value}));
    },
    [dispatch, symbol],
  );

  const clearSettings = useCallback(() => {
    dispatch(clearSymbolSettings(symbol));
  }, [dispatch, symbol]);

  const clearError = useCallback(() => {
    dispatch(clearSymbolErrors(symbol));
  }, [dispatch, symbol]);

  // Load settings on mount
  useEffect(() => {
    if (!settings) {
      loadSettings();
    }
  }, [symbol, settings, loadSettings]);

  return {
    settings,
    loading,
    error,
    isCustomized,
    lastUpdated,
    validation,
    loadSettings,
    saveSettings,
    resetSettings,
    updateSetting,
    clearSettings,
    clearError,
  };
};

export const useSymbolSettingsStats = () => {
  const stats = useSelector(selectSymbolSettingsStats);
  const customizedSymbols = useSelector(selectCustomizedSymbols);
  const symbolsWithCustomSettings = useSelector(
    selectSymbolsWithCustomSettings,
  );

  return {
    ...stats,
    customizedSymbols,
    symbolsWithCustomSettings,
  };
};

export const useSymbolSettingsComparison = (symbols: string[]) => {
  const comparison = useSelector((state: any) =>
    selectSymbolSettingsComparison(state, symbols),
  );

  return comparison;
};

export const useSymbolSettingsActions = () => {
  const dispatch = useDispatch();

  const loadAllSymbolSettings = useCallback(
    (symbols: string[]) => {
      symbols.forEach(symbol => {
        dispatch(loadSymbolSettings(symbol) as any);
      });
    },
    [dispatch],
  );

  const saveAllSymbolSettings = useCallback(
    (symbolsSettings: {[symbol: string]: Partial<SymbolSettings>}) => {
      Object.entries(symbolsSettings).forEach(([symbol, settings]) => {
        dispatch(saveSymbolSettings({symbol, settings}) as any);
      });
    },
    [dispatch],
  );

  const resetAllSymbolSettings = useCallback(
    (symbols: string[]) => {
      symbols.forEach(symbol => {
        dispatch(resetSymbolSettings(symbol) as any);
      });
    },
    [dispatch],
  );

  const clearAllSymbolSettings = useCallback(() => {
    dispatch(clearSymbolSettings(''));
  }, [dispatch]);

  return {
    loadAllSymbolSettings,
    saveAllSymbolSettings,
    resetAllSymbolSettings,
    clearAllSymbolSettings,
  };
};
