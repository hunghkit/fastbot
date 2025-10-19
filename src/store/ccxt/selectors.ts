import {createSelector} from 'reselect';
import {RootState} from '../index';
import {Ticker} from './index';

// Base selectors
export const selectCCXTState = (state: RootState) => state.ccxt;

export const selectExchanges = createSelector(
  [selectCCXTState],
  ccxt => ccxt.exchanges,
);

export const selectSelectedExchange = createSelector(
  [selectCCXTState],
  ccxt => ccxt.selectedExchange,
);

export const selectMarkets = createSelector(
  [selectCCXTState],
  ccxt => ccxt.markets,
);

export const selectTickers = createSelector(
  [selectCCXTState],
  ccxt => ccxt.tickers,
);

export const selectBalance = createSelector(
  [selectCCXTState],
  ccxt => ccxt.balance,
);

export const selectPositions = createSelector(
  [selectCCXTState],
  ccxt => ccxt.positions,
);

export const selectOrders = createSelector(
  [selectCCXTState],
  ccxt => ccxt.orders,
);

export const selectCurrencyDetail = createSelector(
  [selectCCXTState],
  ccxt => ccxt.currencyDetail,
);

export const selectLoading = createSelector(
  [selectCCXTState],
  ccxt => ccxt.loading,
);

export const selectError = createSelector(
  [selectCCXTState],
  ccxt => ccxt.error,
);

// Derived selectors
export const selectMarketsByExchange = createSelector(
  [selectMarkets, selectSelectedExchange],
  (markets, selectedExchange) => {
    if (!selectedExchange) return [];
    return markets[selectedExchange] || [];
  },
);

export const selectTickersByExchange = createSelector(
  [selectTickers, selectSelectedExchange],
  (tickers, selectedExchange) => {
    if (!selectedExchange) return [];
    return tickers[selectedExchange] || [];
  },
);

export const selectBalanceByExchange = createSelector(
  [selectBalance, selectSelectedExchange],
  (balance, selectedExchange) => {
    if (!selectedExchange.apiKey) return {};
    return balance[selectedExchange.apiKey] || {};
  },
);

export const selectPositionsByExchange = createSelector(
  [selectPositions, selectSelectedExchange],
  (positions, selectedExchange) => {
    if (!selectedExchange) return [];
    return positions?.[selectedExchange] || [];
  },
);

export const selectOrdersByExchange = createSelector(
  [selectOrders, selectSelectedExchange],
  (orders, selectedExchange) => {
    if (!selectedExchange) return [];
    return orders?.[selectedExchange] || [];
  },
);

export const selectCurrencyDetailByExchange = createSelector(
  [selectCurrencyDetail, selectSelectedExchange],
  (currencyDetail, selectedExchange) => {
    if (!selectedExchange) return null;
    return currencyDetail?.[selectedExchange] || null;
  },
);

export const selectUSDTTickers = createSelector(
  [selectTickersByExchange],
  tickers => {
    return tickers.filter(ticker => ticker.symbol.includes('/USDT'));
  },
);

export const selectTopTickers = createSelector([selectUSDTTickers], tickers => {
  return tickers
    .sort((a, b) => Math.abs(b.percentage) - Math.abs(a.percentage))
    .slice(0, 20);
});

export const selectTickersByVolume = createSelector(
  [selectUSDTTickers],
  tickers => {
    return tickers.sort((a, b) => b.quoteVolume - a.quoteVolume).slice(0, 20);
  },
);

// Get all tickers from all exchanges
export const selectAllTickers = createSelector([selectTickers], tickers => {
  const allTickers: Ticker[] = [];
  Object.values(tickers).forEach(exchangeTickers => {
    allTickers.push(...exchangeTickers);
  });
  return allTickers;
});

// Get all USDT tickers from all exchanges
export const selectAllUSDTTickers = createSelector(
  [selectAllTickers],
  tickers => {
    return tickers.filter(ticker => ticker.symbol.includes('USDT'));
  },
);

export const selectExchangeInfo = createSelector(
  [selectExchanges, selectSelectedExchange],
  (exchanges, selectedExchange) => {
    if (!selectedExchange) return null;
    return exchanges.find(exchange => exchange.id === selectedExchange) || null;
  },
);

export const selectMarketsLoading = createSelector(
  [selectCCXTState],
  ccxt => ccxt.marketsLoading,
);

export const selectTickersLoading = createSelector(
  [selectCCXTState],
  ccxt => ccxt.tickersLoading,
);

export const selectBalanceLoading = createSelector(
  [selectCCXTState],
  ccxt => ccxt.balanceLoading,
);

export const selectPositionsLoading = createSelector(
  [selectCCXTState],
  ccxt => ccxt.positionsLoading,
);

export const selectOrdersLoading = createSelector(
  [selectCCXTState],
  ccxt => ccxt.ordersLoading,
);

export const selectCurrencyDetailLoading = createSelector(
  [selectCCXTState],
  ccxt => ccxt.currencyDetailLoading,
);

export const selectMarketsError = createSelector(
  [selectCCXTState],
  ccxt => ccxt.marketsError,
);

export const selectTickersError = createSelector(
  [selectCCXTState],
  ccxt => ccxt.tickersError,
);

export const selectBalanceError = createSelector(
  [selectCCXTState],
  ccxt => ccxt.balanceError,
);

export const selectPositionsError = createSelector(
  [selectCCXTState],
  ccxt => ccxt.positionsError,
);

export const selectOrdersError = createSelector(
  [selectCCXTState],
  ccxt => ccxt.ordersError,
);

export const selectCurrencyDetailError = createSelector(
  [selectCCXTState],
  ccxt => ccxt.currencyDetailError,
);

// Search selectors
export const selectTickersBySymbol = createSelector(
  [selectTickersByExchange, (state: RootState, symbol: string) => symbol],
  (tickers, symbol) => {
    return tickers.filter(ticker =>
      ticker.symbol.toLowerCase().includes(symbol.toLowerCase()),
    );
  },
);

export const selectMarketsBySymbol = createSelector(
  [selectMarketsByExchange, (state: RootState, symbol: string) => symbol],
  (markets, symbol) => {
    return markets.filter(market =>
      market.symbol.toLowerCase().includes(symbol.toLowerCase()),
    );
  },
);

// Statistics selectors
export const selectTickerStats = createSelector(
  [selectTickersByExchange],
  tickers => {
    if (tickers.length === 0) return null;

    const totalVolume = tickers.reduce(
      (sum, ticker) => sum + ticker.quoteVolume,
      0,
    );
    const avgPercentage =
      tickers.reduce((sum, ticker) => sum + ticker.percentage, 0) /
      tickers.length;
    const positiveCount = tickers.filter(
      ticker => ticker.percentage > 0,
    ).length;
    const negativeCount = tickers.filter(
      ticker => ticker.percentage < 0,
    ).length;

    return {
      totalTickers: tickers.length,
      totalVolume,
      avgPercentage,
      positiveCount,
      negativeCount,
      positiveRatio: positiveCount / tickers.length,
    };
  },
);

export const selectBalanceStats = createSelector(
  [selectBalanceByExchange],
  balance => {
    const currencies = Object.keys(balance);
    const totalValue = currencies.reduce((sum, currency) => {
      return sum + balance[currency].total;
    }, 0);

    return {
      currencies: currencies.length,
      totalValue,
      currenciesList: currencies,
    };
  },
);
