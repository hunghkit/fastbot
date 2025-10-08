import {createSelector} from 'reselect';
import {RootState} from '../index';
import {SymbolSettings} from './index';

// Basic selectors
export const selectSymbolSettingsState = (state: RootState) =>
  state.symbolSettings;

export const selectAllSymbolSettings = createSelector(
  [selectSymbolSettingsState],
  state => state.settings,
);

export const selectSymbolStateSettingsLoading = createSelector(
  [selectSymbolSettingsState],
  state => state.loading,
);

export const selectSymbolSettingsErrors = createSelector(
  [selectSymbolSettingsState],
  state => state.errors,
);

// Symbol-specific selectors
export const selectSymbolSettings = createSelector(
  [selectAllSymbolSettings, (_: RootState, symbol: string) => symbol],
  (settings, symbol) => {
    return settings[symbol] || null;
  },
);

export const selectSymbolSettingsLoading = createSelector(
  [selectSymbolStateSettingsLoading, (_: RootState, symbol: string) => symbol],
  (loading, symbol) => loading[symbol] || false,
);

export const selectSymbolSettingsError = createSelector(
  [selectSymbolSettingsErrors, (_: RootState, symbol: string) => symbol],
  (errors, symbol) => errors[symbol] || null,
);

export const selectSymbolIsCustomized = createSelector(
  [selectSymbolSettings],
  settings => settings?.isCustomized || false,
);

export const selectSymbolLastUpdated = createSelector(
  [selectSymbolSettings],
  settings => settings?.lastUpdated || null,
);

// Computed selectors
export const selectCustomizedSymbols = createSelector(
  [selectAllSymbolSettings],
  settings => Object.values(settings).filter(s => s.isCustomized),
);

export const selectSymbolsWithCustomSettings = createSelector(
  [selectAllSymbolSettings],
  settings =>
    Object.keys(settings).filter(symbol => settings[symbol].isCustomized),
);

export const selectSymbolSettingsStats = createSelector(
  [selectAllSymbolSettings],
  settings => {
    const symbols = Object.keys(settings);
    const customizedSymbols = symbols.filter(
      symbol => settings[symbol].isCustomized,
    );

    return {
      totalSymbols: symbols.length,
      customizedSymbols: customizedSymbols.length,
      defaultSymbols: symbols.length - customizedSymbols.length,
      symbols,
      customizedSymbolsList: customizedSymbols,
    };
  },
);

// Settings comparison selectors
export const selectSymbolSettingsComparison = createSelector(
  [selectAllSymbolSettings, (_: RootState, symbols: string[]) => symbols],
  (settings, symbols) => {
    const comparison: {[symbol: string]: Partial<SymbolSettings>} = {};

    symbols.forEach(symbol => {
      if (settings[symbol]) {
        comparison[symbol] = {
          maxPositionSize: settings[symbol].maxPositionSize,
          maxDailyLoss: settings[symbol].maxDailyLoss,
          stopLossPercentage: settings[symbol].stopLossPercentage,
          takeProfitPercentage: settings[symbol].takeProfitPercentage,
          orderType: settings[symbol].orderType,
          orderSize: settings[symbol].orderSize,
          leverage: settings[symbol].leverage,
          strategy: settings[symbol].strategy,
          enableAutoTrading: settings[symbol].enableAutoTrading,
          enableNotifications: settings[symbol].enableNotifications,
        };
      }
    });

    return comparison;
  },
);

// Settings validation selectors
export const selectSymbolSettingsValidation = createSelector(
  [selectSymbolSettings],
  settings => {
    if (!settings) return {isValid: false, errors: ['No settings found']};

    const errors: string[] = [];

    if (settings.maxPositionSize <= 0) {
      errors.push('Max position size must be greater than 0');
    }

    if (settings.maxDailyLoss <= 0) {
      errors.push('Max daily loss must be greater than 0');
    }

    if (settings.stopLossPercentage <= 0 || settings.stopLossPercentage > 100) {
      errors.push('Stop loss percentage must be between 0 and 100');
    }

    if (
      settings.takeProfitPercentage <= 0 ||
      settings.takeProfitPercentage > 100
    ) {
      errors.push('Take profit percentage must be between 0 and 100');
    }

    if (settings.orderSize <= 0) {
      errors.push('Order size must be greater than 0');
    }

    if (settings.leverage < 1 || settings.leverage > 20) {
      errors.push('Leverage must be between 1 and 20');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  },
);
