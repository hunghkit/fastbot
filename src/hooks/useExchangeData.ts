// Hooks for Exchange Data Service
import {useEffect, useCallback, useState} from 'react';
import {useSelector, useDispatch} from 'react-redux';
import {exchangeDataService} from '../services/exchangeDataService';
import {
  selectSymbolData,
  selectAllSymbols,
  selectSymbolsByExchange,
  selectIsLoading,
  selectLastUpdate,
  selectError,
  getSymbolPrice,
  getSymbolChange24h,
  getSymbolVolume24h,
  getTechnicalIndicators,
  isSymbolDataFresh,
  type SymbolData,
} from '../store/exchangeData';

// Import helper functions
import {
  getTrendFromEMAs,
  getRSICondition,
  getADXStrength,
} from '../utils/technicalIndicators';

// Hook to manage symbol monitoring
export const useSymbolMonitoring = (exchangeId: string, symbol: string) => {
  const dispatch = useDispatch();
  const symbolData = useSelector((state: any) =>
    selectSymbolData(state, exchangeId, symbol),
  );
  const isLoading = useSelector(selectIsLoading);
  const error = useSelector(selectError);

  // Start monitoring when component mounts
  useEffect(() => {
    exchangeDataService.addSymbol(exchangeId, symbol);

    return () => {
      exchangeDataService.removeSymbol(exchangeId, symbol);
    };
  }, [exchangeId, symbol]);

  // Force update function
  const forceUpdate = useCallback(async () => {
    try {
      await exchangeDataService.forceUpdate(exchangeId, symbol);
    } catch (error) {
      console.error('Failed to force update symbol:', error);
    }
  }, [exchangeId, symbol]);

  // Check if data is fresh
  const isDataFresh = isSymbolDataFresh(symbolData, 60000); // 1 minute

  return {
    symbolData,
    isLoading,
    error,
    forceUpdate,
    isDataFresh,
    price: getSymbolPrice(symbolData),
    change24h: getSymbolChange24h(symbolData),
    volume24h: getSymbolVolume24h(symbolData),
    technicalIndicators: getTechnicalIndicators(symbolData),
  };
};

// Hook to get all symbols for an exchange
export const useExchangeSymbols = (exchangeId: string) => {
  const symbols = useSelector((state: any) =>
    selectSymbolsByExchange(state, exchangeId),
  );
  const isLoading = useSelector(selectIsLoading);
  const lastUpdate = useSelector(selectLastUpdate);

  return {
    symbols,
    isLoading,
    lastUpdate,
    count: symbols.length,
  };
};

// Hook to get all monitored symbols
export const useAllSymbols = () => {
  const symbols = useSelector(selectAllSymbols);
  const isLoading = useSelector(selectIsLoading);
  const lastUpdate = useSelector(selectLastUpdate);

  return {
    symbols,
    isLoading,
    lastUpdate,
    count: Object.keys(symbols).length,
  };
};

// Hook to manage service status
export const useExchangeDataService = () => {
  const [serviceStatus, setServiceStatus] = useState(
    exchangeDataService.getStatus(),
  );

  const refreshStatus = useCallback(() => {
    setServiceStatus(exchangeDataService.getStatus());
  }, []);

  const startService = useCallback(() => {
    exchangeDataService.start();
    refreshStatus();
  }, [refreshStatus]);

  const stopService = useCallback(() => {
    exchangeDataService.stop();
    refreshStatus();
  }, [refreshStatus]);

  const addSymbol = useCallback(
    (exchangeId: string, symbol: string) => {
      exchangeDataService.addSymbol(exchangeId, symbol);
      refreshStatus();
    },
    [refreshStatus],
  );

  const removeSymbol = useCallback(
    (exchangeId: string, symbol: string) => {
      exchangeDataService.removeSymbol(exchangeId, symbol);
      refreshStatus();
    },
    [refreshStatus],
  );

  const forceUpdateSymbol = useCallback(
    async (exchangeId: string, symbol: string) => {
      try {
        await exchangeDataService.forceUpdate(exchangeId, symbol);
      } catch (error) {
        console.error('Failed to force update symbol:', error);
      }
    },
    [],
  );

  // Update status every 30 seconds
  useEffect(() => {
    refreshStatus();

    const interval = setInterval(() => {
      refreshStatus();
    }, 30000);

    return () => clearInterval(interval);
  }, [refreshStatus]);

  return {
    serviceStatus,
    startService,
    stopService,
    addSymbol,
    removeSymbol,
    forceUpdateSymbol,
    refreshStatus,
  };
};

// Hook for bot-specific symbol data
export const useBotSymbolData = (bot: {exchange: string; symbol: string}) => {
  const exchangeId = bot.exchange.toLowerCase().split('_')[0];
  const symbol = bot.symbol;

  const {
    symbolData,
    isLoading,
    error,
    forceUpdate,
    isDataFresh,
    price,
    change24h,
    volume24h,
    technicalIndicators,
  } = useSymbolMonitoring(exchangeId, symbol);

  // Auto-refresh when bot changes
  useEffect(() => {
    if (exchangeId && symbol) {
      exchangeDataService.addSymbol(exchangeId, symbol);
    }
  }, [exchangeId, symbol]);

  return {
    symbolData,
    isLoading,
    error,
    forceUpdate,
    isDataFresh,
    price,
    change24h,
    volume24h,
    technicalIndicators,
    exchangeId,
    symbol,
  };
};

// Hook for real-time price updates
export const useRealTimePrice = (exchangeId: string, symbol: string) => {
  const symbolData = useSelector((state: any) =>
    selectSymbolData(state, exchangeId, symbol),
  );
  const [priceHistory, setPriceHistory] = useState<number[]>([]);

  // Update price history when price changes
  useEffect(() => {
    if (symbolData?.ticker?.last) {
      setPriceHistory(prev => {
        const newHistory = [...prev, symbolData.ticker.last];
        // Keep only last 50 prices
        return newHistory.slice(-50);
      });
    }
  }, [symbolData?.ticker?.last]);

  const currentPrice = getSymbolPrice(symbolData);
  const priceChange =
    priceHistory.length > 1
      ? priceHistory[priceHistory.length - 1] -
        priceHistory[priceHistory.length - 2]
      : 0;

  return {
    currentPrice,
    priceHistory,
    priceChange,
    isUp: priceChange > 0,
    isDown: priceChange < 0,
    isStable: priceChange === 0,
  };
};

// Hook for technical analysis
export const useTechnicalAnalysis = (
  exchangeId: string,
  symbol: string,
  botSettings?: any,
) => {
  const symbolData = useSelector((state: any) =>
    selectSymbolData(state, exchangeId, symbol),
  );
  const technicalIndicators = getTechnicalIndicators(symbolData);

  if (!technicalIndicators) {
    return {
      hasData: false,
      indicators: null,
      trend: 'unknown',
      rsiCondition: 'unknown',
      adxStrength: 'unknown',
    };
  }

  // Use bot settings EMA periods if available, otherwise use default
  const emaPeriods = botSettings?.emaSettings || [21, 50, 89, 200];

  // Map EMA values based on bot settings
  const emaValues = {
    ema21: emaPeriods.includes(21) ? technicalIndicators.ema21 : 0,
    ema50: emaPeriods.includes(50) ? technicalIndicators.ema50 : 0,
    ema89: emaPeriods.includes(89) ? technicalIndicators.ema89 : 0,
    ema200: emaPeriods.includes(200) ? technicalIndicators.ema200 : 0,
    ema34: emaPeriods.includes(34) ? technicalIndicators.ema21 : 0, // Map to available EMA
  };

  const trend = getTrendFromEMAs(
    emaValues.ema21,
    emaValues.ema50,
    emaValues.ema89,
    emaValues.ema200,
  );

  const rsiCondition = getRSICondition(technicalIndicators.rsi);
  const adxStrength = getADXStrength(technicalIndicators.adx);

  return {
    hasData: true,
    indicators: technicalIndicators,
    trend,
    rsiCondition,
    adxStrength,
    ema21: emaValues.ema21,
    ema50: emaValues.ema50,
    ema89: emaValues.ema89,
    ema200: emaValues.ema200,
    ema34: emaValues.ema34,
    rsi: technicalIndicators.rsi,
    adx: technicalIndicators.adx,
    supplyLevels: technicalIndicators.supplyLevels,
    demandLevels: technicalIndicators.demandLevels,
  };
};
