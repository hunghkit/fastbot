import {createSelector} from 'reselect';

import {RootState} from '../index';

// Basic selectors
export const selectExchangeState = (state: RootState) => state.exchange;

export const selectExchanges = createSelector(
  [selectExchangeState],
  state => state.exchanges || [],
);

export const selectSelectedExchangeId = createSelector(
  [selectExchangeState],
  state => state.selectedExchangeId,
);

export const selectIsValidating = createSelector(
  [selectExchangeState],
  state => state.isValidating,
);

export const selectValidationError = createSelector(
  [selectExchangeState],
  state => state.validationError,
);

// Derived selectors
export const selectSelectedExchange = createSelector(
  [selectExchanges, selectSelectedExchangeId],
  (exchanges, selectedId) => {
    if (!selectedId) return null;
    return exchanges.find(ex => ex.id === selectedId) || null;
  },
);

export const selectActiveExchanges = createSelector(
  [selectExchanges],
  exchanges => exchanges?.filter(ex => ex.isActive),
);

export const selectActiveExchange = createSelector(
  [selectExchanges],
  exchanges => exchanges?.filter(ex => ex.isActive)?.[0],
);

export const selectExchangeById = createSelector(
  [selectExchanges, (_: RootState, exchangeId: string) => exchangeId],
  (exchanges, exchangeId) => exchanges.find(ex => ex.id === exchangeId) || null,
);

export const selectExchangeByName = createSelector(
  [selectExchanges, (_: RootState, exchangeName: string) => exchangeName],
  (exchanges, exchangeName) =>
    exchanges.find(ex => ex.exchangeName === exchangeName) || null,
);

// Status selectors
export const selectHasExchanges = createSelector(
  [selectExchanges],
  exchanges => exchanges?.length > 0,
);

export const selectHasActiveExchanges = createSelector(
  [selectActiveExchanges],
  activeExchanges => activeExchanges.length > 0,
);

export const selectExchangeCount = createSelector(
  [selectExchanges],
  exchanges => exchanges.length,
);

export const selectActiveExchangeCount = createSelector(
  [selectActiveExchanges],
  activeExchanges => activeExchanges.length,
);

// Exchange info selectors
export const selectExchangeCredentials = createSelector(
  [selectSelectedExchange],
  selectedExchange => {
    if (!selectedExchange) return null;
    return {
      exchangeKey: selectedExchange.exchangeKey,
      apiKey: selectedExchange.apiKey,
      apiSecretKey: selectedExchange.apiSecretKey,
      password: selectedExchange.password,
    };
  },
);

export const selectExchangeNames = createSelector(
  [selectExchanges],
  exchanges => exchanges.map(ex => ex.exchangeName),
);

export const selectActiveExchangeNames = createSelector(
  [selectActiveExchanges],
  activeExchanges => activeExchanges.map(ex => ex.exchangeName),
);

// Connection status selectors
export const selectIsConnected = createSelector(
  [selectSelectedExchange],
  selectedExchange => selectedExchange?.isActive || false,
);

export const selectConnectionStatus = createSelector(
  [selectHasActiveExchanges, selectIsValidating, selectValidationError],
  (hasActive, isValidating, error) => {
    if (isValidating) return 'validating';
    if (error) return 'error';
    if (hasActive) return 'connected';
    return 'disconnected';
  },
);

// Exchange statistics
export const selectExchangeStats = createSelector(
  [selectExchanges, selectActiveExchanges],
  (exchanges, activeExchanges) => ({
    total: exchanges.length,
    active: activeExchanges.length,
    inactive: exchanges.length - activeExchanges.length,
    lastConnected:
      exchanges.length > 0
        ? Math.max(...exchanges.map(ex => new Date(ex.connectedAt).getTime()))
        : null,
  }),
);
