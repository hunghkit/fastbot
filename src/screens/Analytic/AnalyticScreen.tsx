import React, {useState, useEffect, useCallback, useRef} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
  Animated,
} from 'react-native';
import {useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import LayoutContainer from '../../components/Layout/LayoutContainer';
import Text from '../../components/Text/Text';
import {Icon} from '../../components/Icon';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import {useBotSettings} from '../../store/botSettings/hooks';
import {useMultiExchangeData} from '../../hooks/useMultiExchangeData';
import {useAllSymbols, useTechnicalAnalysis} from '../../hooks/useExchangeData';
import {useMarketSymbols} from '../../hooks/useMarketSymbols';
import {exchangeDataService} from '../../services/exchangeDataService';
import {SymbolData} from '../../store/exchangeData';
import {selectActiveExchanges} from '../../store/exchange/selectors';
import {
  useBotManagement,
  useBots,
  useBotStats,
  useMasterSettings,
} from '../../store/botManagement/hooks';
import {
  useMasterScanSettings,
  useSymbolScanSettings,
  useScanControl,
  useScanLogs,
} from '../../store/scan/hooks';
import {Bot, BotSettings} from '../../store/botManagement';
import BotConfigModal from '../../components/BotConfigModal/BotConfigModal';
import AnalyticDetailModal from '../../components/AnalyticDetailModal';
import SymbolAnalysisModal from '../../components/SymbolAnalysisModal';
import ScanConfigModal from '../../components/ScanConfigModal';

const AnalyticScreen = () => {
  const navigation = useNavigation();
  const {botSettings, updateSettings} = useBotSettings();
  const {fetchAllData} = useMultiExchangeData();
  const {symbols: allSymbols, isLoading: symbolsLoading} = useAllSymbols();
  const {
    marketSymbols,
    loading: marketLoading,
    refetch: refetchMarket,
    loadTickers,
  } = useMarketSymbols();
  const activeExchanges = useSelector(selectActiveExchanges);

  // Redux hooks
  const {deleteBot, updateBotStatus, updateBotSettings, setMasterSettings} =
    useBotManagement();

  const {bots} = useBots();
  const stats = useBotStats();
  const {masterSettings, hasMasterSettings} = useMasterSettings();

  // Scan hooks
  const {masterSettings: masterScanSettings, initializeFromBot} =
    useMasterScanSettings();
  const {
    isScanning,
    scanProgress,
    currentScanningSymbol,
    startScanning,
    stopScanning,
    updateProgress,
  } = useScanControl();
  const {
    logs,
    addInfoLog,
    addSuccessLog,
    addWarningLog,
    addErrorLog,
    clearAllLogs,
  } = useScanLogs();

  const [refreshing, setRefreshing] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showSymbolModal, setShowSymbolModal] = useState(false);
  const [showScanConfigModal, setShowScanConfigModal] = useState(false);
  const [selectedBot, setSelectedBot] = useState<Bot | null>(null);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('');
  const [configModalType, setConfigModalType] = useState<'new' | 'edit'>('new');
  const [activeTab, setActiveTab] = useState<'all-pairs' | 'strategy' | 'logs'>(
    'all-pairs',
  );
  const [logFilter, setLogFilter] = useState<
    'all' | 'scan-results' | 'technical-analysis' | 'errors'
  >('all');
  const [resultTab, setResultTab] = useState<
    'passed' | 'failed' | 'timeout' | 'error' | 'all'
  >('all');
  const [displayCounts, setDisplayCounts] = useState({
    passed: 10,
    failed: 10,
    timeout: 10,
    error: 10,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;
  const [scanStats, setScanStats] = useState({
    symbolsWithData: 0,
    symbolsWithSignals: 0,
  });

  // Scan results state
  const [scanResults, setScanResults] = useState<{
    [symbol: string]: {
      symbol: string;
      status: 'passed' | 'failed' | 'timeout' | 'error';
      reasons: string[];
      data?: {
        currentPrice: number;
        ema21: number;
        ema50: number;
        priceDistanceFromEMA21: number;
        ema50Slope: number;
        isEMAUptrend: boolean;
        isEMADowntrend: boolean;
        hasSignal: boolean;
        hasStrongTrend: boolean;
      };
      timestamp: string;
    };
  }>({});

  // Function to filter and paginate scan results
  const getFilteredAndPaginatedResults = useCallback(() => {
    const allResults = Object.values(scanResults);

    // Filter by result tab
    const filteredResults =
      resultTab === 'all'
        ? allResults
        : allResults.filter(result => result.status === resultTab);

    // Sort: passed first, then failed, then timeout, then error
    const sortedResults = filteredResults.sort((a, b) => {
      const statusOrder = {passed: 0, failed: 1, timeout: 2, error: 3};
      return statusOrder[a.status] - statusOrder[b.status];
    });

    // Paginate
    const startIndex = (currentPage - 1) * recordsPerPage;
    const endIndex = startIndex + recordsPerPage;
    const paginatedResults = sortedResults.slice(startIndex, endIndex);

    return {
      results: paginatedResults,
      totalResults: sortedResults.length,
      totalPages: Math.ceil(sortedResults.length / recordsPerPage),
      hasNextPage: endIndex < sortedResults.length,
      hasPrevPage: currentPage > 1,
    };
  }, [scanResults, resultTab, currentPage, recordsPerPage]);

  // Loading animation
  const spinValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const spinAnimation = Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
    );
    spinAnimation.start();

    return () => spinAnimation.stop();
  }, [spinValue]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // Loading Icon Component
  const LoadingIcon: React.FC<{size?: number; color?: string}> = ({
    size = 48,
    color = COLORS.textDescription,
  }) => {
    // Local spin value for perpetual looping animation
    const localSpin = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      const spinAnim = Animated.loop(
        Animated.timing(localSpin, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      );
      spinAnim.start();

      return () => spinAnim.stop();
    }, [localSpin]);

    const localSpinInterpolate = localSpin.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg'],
    });

    return (
      <Animated.View style={{transform: [{rotate: localSpinInterpolate}]}}>
        <Icon name="refresh-cw" size={size} color={color} />
      </Animated.View>
    );
  };

  // Symbol Detail Display Component
  const SymbolDetailDisplay: React.FC<{symbol: string}> = ({symbol}) => {
    const exchangeKey = activeExchanges[0]?.exchangeKey || 'binance';
    const settings = masterSettings?.settings || (botSettings as any);
    const {hasData, indicators, ema21, ema50} = useTechnicalAnalysis(
      exchangeKey,
      symbol,
      settings,
    );

    if (!hasData) {
      return (
        <View style={styles.symbolDetailContainer}>
          <View style={styles.loadingRow}>
            <LoadingIcon size={16} color={COLORS.textDescription} />
            <Text size={10} color={COLORS.textDescription} marginLeft={8}>
              Đang tải dữ liệu indicators...
            </Text>
          </View>
        </View>
      );
    }

    const currentPrice = indicators?.currentPrice || 0;
    const priceDistanceFromEMA21 = ema21
      ? Math.abs((currentPrice - ema21) / ema21) * 100
      : 0;

    // Tính độ dốc EMA50 (giả sử có dữ liệu EMA50 trước đó)
    const ema50Slope = ema50 && ema21 ? ((ema21 - ema50) / ema50) * 100 : 0;
    const isEMAUptrend = ema21 && ema50 ? ema21 > ema50 : false;
    const isEMADowntrend = ema21 && ema50 ? ema21 < ema50 : false;
    const hasSignal = priceDistanceFromEMA21 <= 0.5;
    const hasStrongTrend = Math.abs(ema50Slope) >= 0.1; // EMA50 có độ dốc >= 0.1%

    return (
      <View style={styles.symbolDetailContainer}>
        <View style={styles.detailColumns}>
          {/* Left column */}
          <View style={styles.detailColumn}>
            <View style={styles.detailRow}>
              <Text size={10} color={COLORS.textDescription}>
                Giá hiện tại:
              </Text>
              <Text size={10} color="white" font="medium">
                ${currentPrice.toFixed(4)}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text size={10} color={COLORS.textDescription}>
                EMA21:
              </Text>
              <Text size={10} color="white" font="medium">
                ${ema21?.toFixed(4) || 'N/A'}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text size={10} color={COLORS.textDescription}>
                EMA50:
              </Text>
              <Text size={10} color="white" font="medium">
                ${ema50?.toFixed(4) || 'N/A'}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text size={10} color={COLORS.textDescription}>
                Khoảng cách EMA21:
              </Text>
              <Text
                size={10}
                color={
                  priceDistanceFromEMA21 <= 0.5
                    ? COLORS.textGreen
                    : COLORS.textDescription
                }
                font="medium">
                {priceDistanceFromEMA21.toFixed(2)}%
              </Text>
            </View>
          </View>

          {/* Right column */}
          <View style={styles.detailColumn}>
            <View style={styles.detailRow}>
              <Text size={10} color={COLORS.textDescription}>
                Độ dốc EMA50:
              </Text>
              <Text
                size={10}
                color={ema50Slope >= 0 ? COLORS.textGreen : COLORS.warning}
                font="medium">
                {ema50Slope.toFixed(2)}%
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text size={10} color={COLORS.textDescription}>
                Xu hướng:
              </Text>
              <Text
                size={10}
                color={
                  isEMAUptrend
                    ? COLORS.textGreen
                    : isEMADowntrend
                    ? COLORS.warning
                    : COLORS.textDescription
                }
                font="medium">
                {isEMAUptrend ? 'Tăng' : isEMADowntrend ? 'Giảm' : 'Sideways'}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text size={10} color={COLORS.textDescription}>
                Tín hiệu:
              </Text>
              <Text
                size={10}
                color={
                  hasSignal && hasStrongTrend
                    ? COLORS.textGreen
                    : COLORS.textDescription
                }
                font="medium">
                {hasSignal && hasStrongTrend ? 'CÓ' : 'KHÔNG'}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text size={10} color={COLORS.textDescription}>
                Điều kiện:
              </Text>
              <Text size={10} color={COLORS.textDescription}>
                EMA50 dốc
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  // Function to filter symbols based on scan settings
  const getFilteredSymbols = useCallback(() => {
    if (!masterScanSettings) {
      return [];
    }

    const {whitelist, blacklist, minVolume} = masterScanSettings;

    let sourceSymbols: string[] = [];

    // If whitelist exists, use monitored symbols (from allSymbols)
    if (whitelist && whitelist.length > 0) {
      console.log('📋 Using whitelist - filtering from monitored symbols');
      const allSymbolNames = new Set<string>();
      Object.values(allSymbols as Record<string, SymbolData>).forEach(
        (symbolData: SymbolData) => {
          if (symbolData && symbolData.symbol) {
            allSymbolNames.add(symbolData.symbol);
          }
        },
      );
      sourceSymbols = Array.from(allSymbolNames);
    } else {
      // No whitelist - use market symbols
      console.log('🌐 No whitelist - using market symbols');
      sourceSymbols = marketSymbols.map(ticker => ticker.symbol);
    }

    let filteredSymbols = sourceSymbols;

    // Apply whitelist filter (only if whitelist exists)
    if (whitelist && whitelist.length > 0) {
      filteredSymbols = filteredSymbols.filter(symbol =>
        whitelist.some(whitelistSymbol =>
          symbol.toUpperCase().includes(whitelistSymbol.toUpperCase()),
        ),
      );
    }

    // Apply blacklist filter
    if (blacklist && blacklist.length > 0) {
      filteredSymbols = filteredSymbols.filter(
        symbol =>
          !blacklist.some(blacklistSymbol =>
            symbol.toUpperCase().includes(blacklistSymbol.toUpperCase()),
          ),
      );
    }

    // Apply volume filter
    if (minVolume && minVolume > 0) {
      filteredSymbols = filteredSymbols.filter(symbol => {
        // Try to get volume from market symbols first
        const marketTicker = marketSymbols.find(
          ticker => ticker.symbol === symbol,
        );
        if (marketTicker) {
          return (marketTicker.quoteVolume || 0) >= minVolume;
        }

        // Fallback to monitored symbols
        const symbolData = Object.values(
          allSymbols as Record<string, SymbolData>,
        ).find((data: SymbolData) => data && data.symbol === symbol);
        const tickerVolume =
          symbolData?.ticker?.quoteVolume || symbolData?.ticker?.volume || 0;
        return tickerVolume >= minVolume;
      });
    }

    return filteredSymbols;
  }, [masterScanSettings, allSymbols, marketSymbols]);

  // Load tickers when needed
  useEffect(() => {
    if (
      marketSymbols.length === 0 &&
      !marketLoading &&
      activeExchanges.length > 0
    ) {
      // Load tickers for the first active exchange
      const firstExchange = activeExchanges[0];
      if (firstExchange?.exchangeKey) {
        console.log(`🔄 Loading tickers for ${firstExchange.exchangeKey}`);
        loadTickers(firstExchange.exchangeKey);
      }
    }
  }, [marketSymbols.length, marketLoading, activeExchanges, loadTickers]);

  // Initialize master set tings from botSettings
  useEffect(() => {
    if (!hasMasterSettings && botSettings) {
      const masterBotSettings = {
        id: 'master',
        name: 'Master Bot Settings',
        settings: {
          ...botSettings,
          // Ensure all required fields are present
          exchange: botSettings.exchange || 'binance',
          strategyType: botSettings.strategyType || 'Trend',
          supplyLevels: botSettings.supplyLevels || [],
          demandLevels: botSettings.demandLevels || [],
          supplyStrength: botSettings.supplyStrength || 50,
          demandStrength: botSettings.demandStrength || 50,
          stopLossMode: botSettings.stopLossMode || 'risk',
          stopLossPrice: botSettings.stopLossPrice || 0,
          stopLossCandles: botSettings.stopLossCandles || 20,
          stopLossSupplyDemandEnabled:
            botSettings.stopLossSupplyDemandEnabled || false,
          dcaLevels: botSettings.dcaLevels || 5,
          dcaStepPercent: botSettings.dcaStepPercent || 2.0,
          dcaMaxLevels: botSettings.dcaMaxLevels || 10,
          dcaEnabled: botSettings.dcaEnabled || false,
          dcaMode: botSettings.dcaMode || 'percentage',
          dcaPrice: botSettings.dcaPrice || 0,
          dcaPercentage: botSettings.dcaPercentage || 5,
          gridSpacing: botSettings.gridSpacing || 1.0,
          gridLevels: botSettings.gridLevels || 10,
          gridRebalancePercent: botSettings.gridRebalancePercent || 5.0,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setMasterSettings(masterBotSettings);
    }
  }, [hasMasterSettings, botSettings, setMasterSettings]);

  const openEditBotModal = useCallback((bot: Bot) => {
    setConfigModalType('edit');
    setSelectedBot(bot);
    setShowConfigModal(true);
  }, []);

  const openAnalyticDetailModal = useCallback((bot: Bot) => {
    setSelectedBot(bot);
    setShowDetailModal(true);
  }, []);

  const closeDetailModal = useCallback(() => {
    setShowDetailModal(false);
    setSelectedBot(null);
  }, []);

  const closeConfigModal = useCallback(() => {
    setShowConfigModal(false);
    setSelectedBot(null);
  }, []);

  const openSymbolModal = useCallback((symbol: string) => {
    setSelectedSymbol(symbol);
    setShowSymbolModal(true);
  }, []);

  const closeSymbolModal = useCallback(() => {
    setShowSymbolModal(false);
    setSelectedSymbol('');
  }, []);

  const openScanConfigModal = useCallback(() => {
    setShowScanConfigModal(true);
  }, []);

  const closeScanConfigModal = useCallback(() => {
    setShowScanConfigModal(false);
  }, []);

  // Scan functions
  const startScanProcess = useCallback(async () => {
    try {
      startScanning();
      addInfoLog('Bắt đầu quá trình scan tất cả cặp');

      // Simulate scan process
      const symbols = marketSymbols.map(ticker => ticker.symbol);
      const exchangeKey = activeExchanges[0]?.exchangeKey || 'binance';
      const settings = masterSettings?.settings || (botSettings as any);

      for (let i = 0; i < symbols.length; i++) {
        const symbol = symbols[i];
        updateProgress((i / symbols.length) * 100, symbol);
        addInfoLog(`Đang scan ${symbol}`, symbol);

        // Wait for indicators data to be available
        let attempts = 0;
        const maxAttempts = 10; // Maximum 10 seconds wait
        let hasIndicatorsData = false;

        // First, force fetch OHLCV data from CCXT
        addInfoLog(`Fetching OHLCV data for ${symbol}`, symbol);
        try {
          await exchangeDataService.forceUpdate(exchangeKey, symbol);
          addInfoLog(`OHLCV data fetched for ${symbol}`, symbol);
        } catch (error) {
          addErrorLog(
            `Failed to fetch OHLCV data for ${symbol}: ${error}`,
            symbol,
          );
        }

        while (attempts < maxAttempts && !hasIndicatorsData) {
          // Check if indicators data is available
          const symbolData = exchangeDataService.getSymbolData(
            exchangeKey,
            symbol,
          );
          const technicalIndicators = symbolData?.technicalIndicators;

          if (
            technicalIndicators &&
            technicalIndicators.ema21 &&
            technicalIndicators.ema50
          ) {
            hasIndicatorsData = true;
            addInfoLog(`Dữ liệu indicators sẵn sàng cho ${symbol}`, symbol);
          } else {
            attempts++;
            addInfoLog(
              `Đợi dữ liệu indicators cho ${symbol} (${attempts}/${maxAttempts})`,
              symbol,
            );
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }

        if (hasIndicatorsData) {
          // Perform analysis with available indicators
          const symbolData = exchangeDataService.getSymbolData(
            exchangeKey,
            symbol,
          );
          const technicalIndicators = symbolData?.technicalIndicators;

          if (technicalIndicators) {
            const currentPrice = technicalIndicators.currentPrice || 0;
            const ema21 = technicalIndicators.ema21 || 0;
            const ema50 = technicalIndicators.ema50 || 0;
            const priceDistanceFromEMA21 = ema21
              ? Math.abs((currentPrice - ema21) / ema21) * 100
              : 0;
            const ema50Slope =
              ema50 && ema21 ? ((ema21 - ema50) / ema50) * 100 : 0;
            const isEMAUptrend = ema21 && ema50 ? ema21 > ema50 : false;
            const isEMADowntrend = ema21 && ema50 ? ema21 < ema50 : false;
            const hasSignal = priceDistanceFromEMA21 <= 0.5;
            const hasStrongTrend = Math.abs(ema50Slope) >= 0.1;

            // Analyze reasons
            const reasons: string[] = [];
            let status: 'passed' | 'failed' | 'timeout' | 'error' = 'failed';
            let signalReversal = false;
            let signalDirection = '';

            if (!hasSignal) {
              reasons.push(
                `Giá cách EMA21 quá xa (${priceDistanceFromEMA21.toFixed(
                  2,
                )}% > 0.5%)`,
              );
            }
            if (!hasStrongTrend) {
              reasons.push(
                `EMA50 không có độ dốc mạnh (${ema50Slope.toFixed(2)}% < 0.1%)`,
              );
            }
            if (!isEMAUptrend && !isEMADowntrend) {
              reasons.push('EMA21 và EMA50 gần nhau (xu hướng không rõ ràng)');
            }

            // Calculate entry, SL, TP for all symbols
            const entryPrice = currentPrice;
            const stopLoss = ema50; // SL tại EMA50
            const riskRewardRatio = 2; // RR 1:2
            const riskAmount = Math.abs(entryPrice - stopLoss);
            const takeProfit = isEMAUptrend
              ? entryPrice + riskAmount * riskRewardRatio // Long: TP = Entry + (Risk * 2)
              : entryPrice - riskAmount * riskRewardRatio; // Short: TP = Entry - (Risk * 2)

            // Determine status
            if (
              hasSignal &&
              hasStrongTrend &&
              (isEMAUptrend || isEMADowntrend)
            ) {
              // Check for signal reversal (signal vs candle direction)

              // Get recent candle data to determine candle direction
              const symbolData = exchangeDataService.getSymbolData(
                exchangeKey,
                symbol,
              );
              const ohlcv = symbolData?.ohlcv;

              if (ohlcv && ohlcv.length >= 2) {
                const currentCandle = ohlcv[ohlcv.length - 1];
                const previousCandle = ohlcv[ohlcv.length - 2];

                // Determine candle direction (bullish/bearish)
                const currentCandleBullish =
                  currentCandle[4] > currentCandle[1]; // Close > Open
                const currentCandleBearish =
                  currentCandle[4] < currentCandle[1]; // Close < Open

                // Determine signal direction based on EMA trend
                const signalLong = isEMAUptrend;
                const signalShort = isEMADowntrend;

                // Check for reversal
                if (signalLong && currentCandleBearish) {
                  signalReversal = true;
                  signalDirection = 'LONG';
                } else if (signalShort && currentCandleBullish) {
                  signalReversal = true;
                  signalDirection = 'SHORT';
                }
              }

              status = 'passed';

              // Add trading levels to reasons
              if (signalReversal) {
                reasons.push(
                  `⚠️ ${signalDirection} signal nhưng nến ${
                    signalDirection === 'LONG' ? 'bearish' : 'bullish'
                  } - CẢNH BÁO`,
                );
              }
              reasons.push(`📈 Signal: ${isEMAUptrend ? 'LONG' : 'SHORT'}`);
              reasons.push(`💰 Entry: $${entryPrice.toFixed(4)}`);
              reasons.push(`🛡️ SL: $${stopLoss.toFixed(4)}`);
              reasons.push(`🎯 TP: $${takeProfit.toFixed(4)}`);
              reasons.push(`📊 RR: 1:${riskRewardRatio}`);
            }

            // Save scan result
            setScanResults(prev => ({
              ...prev,
              [symbol]: {
                symbol,
                status,
                reasons,
                data: {
                  currentPrice,
                  ema21,
                  ema50,
                  entryPrice,
                  stopLoss,
                  takeProfit,
                  riskRewardRatio,
                  priceDistanceFromEMA21,
                  ema50Slope,
                  isEMAUptrend,
                  isEMADowntrend,
                  hasSignal,
                  hasStrongTrend,
                  signalReversal,
                  signalDirection,
                },
                timestamp: new Date().toISOString(),
              },
            }));

            // Add detailed logs for failed symbols
            if (status === 'failed') {
              addWarningLog(`❌ ${symbol} FAILED - Lý do:`, symbol);
              reasons.forEach((reason, index) => {
                addInfoLog(`  ${index + 1}. ${reason}`, symbol);
              });
              addInfoLog(
                `📊 Dữ liệu: Giá=${currentPrice.toFixed(
                  4,
                )}, EMA21=${ema21.toFixed(4)}, EMA50=${ema50.toFixed(4)}`,
                symbol,
              );
            } else if (status === 'passed') {
              addSuccessLog(
                `✅ ${symbol} PASSED - Thỏa mãn Trend Strategy`,
                symbol,
              );
              addInfoLog(
                `📊 Dữ liệu: Giá=${currentPrice.toFixed(
                  4,
                )}, EMA21=${ema21.toFixed(4)}, EMA50=${ema50.toFixed(4)}`,
                symbol,
              );
            }

            addSuccessLog(
              `Hoàn thành scan ${symbol} - ${
                status === 'passed' ? 'PASSED' : 'FAILED'
              }`,
              symbol,
            );
          } else {
            setScanResults(prev => ({
              ...prev,
              [symbol]: {
                symbol,
                status: 'error',
                reasons: ['Không có dữ liệu technical indicators'],
                timestamp: new Date().toISOString(),
              },
            }));
            addWarningLog(`Không có dữ liệu indicators cho ${symbol}`, symbol);
          }
        } else {
          setScanResults(prev => ({
            ...prev,
            [symbol]: {
              symbol,
              status: 'timeout',
              reasons: ['Timeout: Không có dữ liệu indicators sau 10 giây'],
              timestamp: new Date().toISOString(),
            },
          }));
          addWarningLog(
            `Timeout: Không có dữ liệu indicators cho ${symbol}`,
            symbol,
          );
        }
      }

      updateProgress(100);
      addSuccessLog('Hoàn thành scan tất cả cặp');

      setTimeout(() => {
        stopScanning();
      }, 1000);
    } catch (error) {
      addErrorLog('Lỗi trong quá trình scan', undefined, error?.toString());
      stopScanning();
    }
  }, [
    marketSymbols,
    activeExchanges,
    masterSettings,
    botSettings,
    startScanning,
    stopScanning,
    updateProgress,
    addInfoLog,
    addSuccessLog,
    addWarningLog,
    addErrorLog,
  ]);

  const stopScanProcess = useCallback(() => {
    stopScanning();
    addWarningLog('Dừng quá trình scan');
  }, [stopScanning, addWarningLog]);

  const getLogColor = (type: 'info' | 'success' | 'warning' | 'error') => {
    switch (type) {
      case 'success':
        return COLORS.textGreen;
      case 'warning':
        return COLORS.textYellow;
      case 'error':
        return COLORS.warning;
      case 'info':
      default:
        return COLORS.textDescription;
    }
  };

  const deleteBotAction = useCallback(
    (botId: string) => {
      Alert.alert('Xác nhận xóa', 'Bạn có chắc chắn muốn xóa bot này?', [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            deleteBot(botId);
            Alert.alert('Thành công', 'Bot đã được xóa');
          },
        },
      ]);
    },
    [deleteBot],
  );

  const updateBotStatusAction = useCallback(
    (botId: string, status: 'stopped' | 'running' | 'paused') => {
      updateBotStatus(botId, status);
    },
    [updateBotStatus],
  );

  const updateBotSettingsAction = useCallback(
    (botId: string, settings: Partial<BotSettings>) => {
      updateBotSettings(botId, settings);
    },
    [updateBotSettings],
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchAllData();
    } catch (error) {
      console.error('Failed to refresh bot data:', error);
    } finally {
      setRefreshing(false);
    }
  }, [fetchAllData]);

  // Helper functions for analysis
  const getExchangeKey = (exchangeId: string) => {
    return exchangeId.split('_')[0];
  };

  const handleBotControl = (
    botId: string,
    action: 'start' | 'stop' | 'pause',
  ) => {
    Alert.alert(
      'Xác nhận',
      `Bạn có chắc chắn muốn ${
        action === 'start'
          ? 'khởi động'
          : action === 'stop'
          ? 'dừng'
          : 'tạm dừng'
      } bot này?`,
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Xác nhận',
          onPress: () => {
            updateBotStatusAction(
              botId,
              action === 'start'
                ? 'running'
                : action === 'stop'
                ? 'stopped'
                : 'paused',
            );
          },
        },
      ],
    );
  };

  const getStatusColor = (status: 'stopped' | 'running' | 'paused') => {
    switch (status) {
      case 'running':
        return COLORS.textGreen;
      case 'paused':
        return COLORS.textYellow;
      case 'stopped':
        return COLORS.warning;
      default:
        return COLORS.textDescription;
    }
  };

  const getStatusText = (status: 'stopped' | 'running' | 'paused') => {
    switch (status) {
      case 'running':
        return 'Đang chạy';
      case 'paused':
        return 'Tạm dừng';
      case 'stopped':
        return 'Đã dừng';
      default:
        return 'Không xác định';
    }
  };

  // Component: Suggestion card per symbol using current settings
  const SymbolSuggestionCard: React.FC<{symbol: string}> = ({symbol}) => {
    const exchangeKey = activeExchanges[0]?.exchangeKey || 'binance';
    const settings = masterSettings?.settings || (botSettings as any);
    const {hasData, indicators, ema21, ema50, rsi, adx} = useTechnicalAnalysis(
      exchangeKey,
      symbol,
      settings,
    );

    const currentPrice = indicators?.currentPrice || 0;
    let signal: 'LONG' | 'SHORT' | 'WAIT' = 'WAIT';
    const reasons: string[] = [];

    if (hasData && currentPrice > 0) {
      if (ema21 && ema50) {
        if (ema21 > ema50) {
          signal = 'LONG';
          reasons.push('EMA21 > EMA50');
        } else if (ema21 < ema50) {
          signal = 'SHORT';
          reasons.push('EMA21 < EMA50');
        }
      }
      if (typeof rsi === 'number') {
        if (rsi > 70) reasons.push('RSI quá mua');
        if (rsi < 30) reasons.push('RSI quá bán');
      }
      if (typeof adx === 'number') reasons.push(`ADX ${adx.toFixed(1)}`);
    }

    const riskPercent = settings?.riskPerTrade || 2;
    const tpCount = settings?.takeProfitCount || 2;
    const entryPrice = currentPrice;
    const riskAmount = entryPrice * (riskPercent / 100);
    const stopLoss =
      signal === 'SHORT' ? entryPrice + riskAmount : entryPrice - riskAmount;
    const takeProfits = Array.from({length: tpCount}, (_, i) => {
      const ratio = i + 1;
      return {
        id: `tp_${ratio}`,
        price:
          signal === 'SHORT'
            ? entryPrice - ratio * riskAmount
            : entryPrice + ratio * riskAmount,
        ratio,
      };
    });

    // Show loading state
    if (!hasData) {
      return (
        <View style={styles.suggestCard}>
          <View style={styles.suggestHeader}>
            <Text font="bold" size={14} color="white">
              {symbol}
            </Text>
            <View style={styles.loadingIndicator}>
              <LoadingIcon size={12} color={COLORS.textDescription} />
            </View>
          </View>
          <View style={styles.suggestRow}>
            <Text size={12} color={COLORS.textDescription}>
              Entry
            </Text>
            <Text font="medium" size={12} color={COLORS.textDescription}>
              Loading...
            </Text>
          </View>
          <View style={styles.suggestRow}>
            <Text size={12} color={COLORS.textDescription}>
              SL
            </Text>
            <Text font="medium" size={12} color={COLORS.textDescription}>
              Loading...
            </Text>
          </View>
          <View style={styles.suggestTPs}>
            <View style={styles.suggestTPItem}>
              <Text size={10} color={COLORS.textDescription}>
                TP 1
              </Text>
              <Text font="medium" size={12} color={COLORS.textDescription}>
                Loading...
              </Text>
            </View>
            <View style={styles.suggestTPItem}>
              <Text size={10} color={COLORS.textDescription}>
                TP 2
              </Text>
              <Text font="medium" size={12} color={COLORS.textDescription}>
                Loading...
              </Text>
            </View>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.suggestCard}>
        <View style={styles.suggestHeader}>
          <Text font="bold" size={14} color="white">
            {symbol}
          </Text>
          <Text
            size={12}
            color={
              signal === 'LONG'
                ? COLORS.textGreen
                : signal === 'SHORT'
                ? COLORS.warning
                : COLORS.textDescription
            }>
            {signal === 'LONG' ? 'LONG' : signal === 'SHORT' ? 'SHORT' : 'WAIT'}
          </Text>
        </View>
        <View style={styles.suggestRow}>
          <Text size={12} color={COLORS.textDescription}>
            Entry
          </Text>
          <Text font="medium" size={12} color="white">
            ${entryPrice ? entryPrice.toFixed(2) : 'N/A'}
          </Text>
        </View>
        <View style={styles.suggestRow}>
          <Text size={12} color={COLORS.textDescription}>
            SL ({riskPercent}%)
          </Text>
          <Text font="medium" size={12} color={COLORS.warning}>
            ${stopLoss ? stopLoss.toFixed(2) : 'N/A'}
          </Text>
        </View>
        <View style={styles.suggestTPs}>
          {takeProfits.map(tp => (
            <View key={tp.id} style={styles.suggestTPItem}>
              <Text size={10} color={COLORS.textDescription}>
                TP {tp.ratio}
              </Text>
              <Text font="medium" size={12} color={COLORS.textGreen}>
                ${tp.price.toFixed(2)}
              </Text>
            </View>
          ))}
        </View>
        {reasons.length > 0 && (
          <View style={styles.suggestReasons}>
            {reasons.slice(0, 3).map((r, i) => (
              <View key={i} style={styles.reasonPill}>
                <Text size={10} color={COLORS.textDescription}>
                  {r}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  // Bot Card Component
  const BotCard: React.FC<{bot: Bot}> = ({bot}) => (
    <TouchableOpacity
      style={styles.botCard}
      onPress={() => openAnalyticDetailModal(bot)}>
      <View style={styles.botCardHeader}>
        <View style={styles.botInfo}>
          <Text font="bold" size={16} color="white">
            {bot.name}
          </Text>
          <Text size={12} color={COLORS.textDescription}>
            {bot.strategy} • {bot.exchange} • {bot.symbol}
          </Text>
        </View>
        <View style={styles.botActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => openEditBotModal(bot)}>
            <Icon name="settings" size={16} color={COLORS.textDescription} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => deleteBotAction(bot.id)}>
            <Icon name="trash-2" size={16} color={COLORS.warning} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.botStatus}>
        <View
          style={[
            styles.statusIndicator,
            {backgroundColor: getStatusColor(bot.status)},
          ]}
        />
        <Text font="medium" size={14} color={getStatusColor(bot.status)}>
          {getStatusText(bot.status)}
        </Text>
      </View>

      <View style={styles.botStats}>
        <View style={styles.statItem}>
          <Text
            font="bold"
            size={14}
            color={bot.stats.totalPnl >= 0 ? COLORS.textGreen : COLORS.warning}>
            ${bot.stats.totalPnl.toFixed(2)}
          </Text>
          <Text size={10} color={COLORS.textDescription}>
            P&L
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text font="bold" size={14} color="white">
            {bot.stats.totalTrades}
          </Text>
          <Text size={10} color={COLORS.textDescription}>
            Lệnh
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text font="bold" size={14} color="white">
            {bot.stats.winRate.toFixed(1)}%
          </Text>
          <Text size={10} color={COLORS.textDescription}>
            Win Rate
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text
            font="bold"
            size={14}
            color={bot.stats.dailyPnl >= 0 ? COLORS.textGreen : COLORS.warning}>
            ${bot.stats.dailyPnl.toFixed(2)}
          </Text>
          <Text size={10} color={COLORS.textDescription}>
            Hôm nay
          </Text>
        </View>
      </View>

      <View style={styles.botControls}>
        {bot.status === 'stopped' && (
          <TouchableOpacity
            style={[styles.controlButton, styles.startButton]}
            onPress={() => handleBotControl(bot.id, 'start')}>
            <Icon name="play" size={16} color="white" />
            <Text font="medium" size={12} color="white" marginLeft={4 * scaleW}>
              Khởi động
            </Text>
          </TouchableOpacity>
        )}

        {bot.status === 'running' && (
          <>
            <TouchableOpacity
              style={[styles.controlButton, styles.pauseButton]}
              onPress={() => handleBotControl(bot.id, 'pause')}>
              <Icon name="pause" size={16} color="white" />
              <Text
                font="medium"
                size={12}
                color="white"
                marginLeft={4 * scaleW}>
                Tạm dừng
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.controlButton, styles.stopButton]}
              onPress={() => handleBotControl(bot.id, 'stop')}>
              <Icon name="stop" size={16} color="white" />
              <Text
                font="medium"
                size={12}
                color="white"
                marginLeft={4 * scaleW}>
                Dừng
              </Text>
            </TouchableOpacity>
          </>
        )}

        {bot.status === 'paused' && (
          <>
            <TouchableOpacity
              style={[styles.controlButton, styles.startButton]}
              onPress={() => handleBotControl(bot.id, 'start')}>
              <Icon name="play" size={16} color="white" />
              <Text
                font="medium"
                size={12}
                color="white"
                marginLeft={4 * scaleW}>
                Tiếp tục
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.controlButton, styles.stopButton]}
              onPress={() => handleBotControl(bot.id, 'stop')}>
              <Icon name="stop" size={16} color="white" />
              <Text
                font="medium"
                size={12}
                color="white"
                marginLeft={4 * scaleW}>
                Dừng
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}>
            <Icon name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text font="bold" size={20} color="white" style={styles.headerTitle}>
            Phân tích
          </Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.scanButton}
            onPress={isScanning ? stopScanProcess : startScanProcess}>
            <Icon
              name={isScanning ? 'stop' : 'play'}
              size={16}
              color={isScanning ? COLORS.warning : COLORS.text}
            />
            <Text
              size={12}
              color={isScanning ? COLORS.warning : COLORS.text}
              marginLeft={4 * scaleW}>
              {isScanning ? 'Dừng' : 'Scan'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.scanConfigButton}
            onPress={openScanConfigModal}>
            <Icon name="settings" size={20} color={COLORS.textDescription} />
            <Text
              size={12}
              color={COLORS.textDescription}
              marginLeft={4 * scaleW}>
              Cấu hình
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderTabs = () => {
    const tabs = [
      {key: 'all-pairs', label: 'Tất cả cặp', icon: 'trending-up'},
      {key: 'strategy', label: 'Chiến lược', icon: 'target'},
      {key: 'logs', label: 'Log', icon: 'file'},
    ];

    return (
      <View style={styles.tabsContainer}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key as any)}>
            <Icon
              name={tab.icon as any}
              size={16}
              color={activeTab === tab.key ? 'white' : COLORS.textDescription}
            />
            <Text
              size={12}
              color={activeTab === tab.key ? 'white' : COLORS.textDescription}
              marginLeft={4 * scaleW}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  // Helper function to render result tabs
  const renderResultTabs = () => {
    const resultTabs = [
      {key: 'all', label: 'Tất cả', icon: 'list'},
      {key: 'passed', label: 'Passed', icon: 'check-circle'},
      {key: 'failed', label: 'Failed', icon: 'x-circle'},
      {key: 'timeout', label: 'Timeout', icon: 'clock'},
      {key: 'error', label: 'Error', icon: 'alert-circle'},
    ];

    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.resultTabsScrollContainer}
        contentContainerStyle={styles.resultTabsContainer}>
        {resultTabs.map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.resultTab,
              resultTab === tab.key && styles.activeResultTab,
            ]}
            onPress={() => setResultTab(tab.key as any)}>
            <Icon
              name={tab.icon as any}
              size={14}
              color={resultTab === tab.key ? 'white' : COLORS.textDescription}
            />
            <Text
              size={11}
              color={resultTab === tab.key ? 'white' : COLORS.textDescription}
              marginLeft={4 * scaleW}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  // Helper function to render scan results by status
  const renderScanResultsByStatus = (
    status: 'passed' | 'failed' | 'timeout' | 'error',
  ) => {
    const results = Object.values(scanResults).filter(
      result => result.status === status,
    );
    const displayCount = displayCounts[status];
    const visibleResults = results.slice(0, displayCount);
    const hasMore = results.length > displayCount;

    const handleShowMore = () => {
      setDisplayCounts(prev => ({
        ...prev,
        [status]: prev[status] + 10,
      }));
    };

    const getStatusLabel = (status: string) => {
      switch (status) {
        case 'passed':
          return 'PASSED';
        case 'failed':
          return 'FAILED';
        case 'timeout':
          return 'TIMEOUT';
        case 'error':
          return 'ERROR';
        default:
          return status.toUpperCase();
      }
    };

    return (
      <>
        {visibleResults.map((result, index) => (
          <TouchableOpacity
            key={result.symbol}
            style={[
              styles.scanResultCard,
              result.status === 'passed' &&
                ((result.data as any)?.signalReversal
                  ? styles.scanResultCardWarning
                  : styles.scanResultCardPassed),
              result.status === 'failed' && styles.scanResultCardFailed,
              result.status === 'timeout' && styles.scanResultCardTimeout,
              result.status === 'error' && styles.scanResultCardError,
            ]}
            onPress={() => {
              navigation.navigate('CurrencyDetailScreen', {
                symbol: result.symbol,
                data: result,
                ticker: {
                  symbol: result.symbol,
                  last: result.data?.currentPrice,
                },
              });
            }}>
            <View style={styles.scanResultHeader}>
              <Text size={12} color="white" font="bold">
                {result.symbol}
              </Text>
              <View
                style={[
                  styles.statusBadge,
                  result.status === 'passed' &&
                    ((result.data as any)?.signalReversal
                      ? styles.statusBadgeWarning
                      : styles.statusBadgePassed),
                  result.status === 'failed' && styles.statusBadgeFailed,
                  result.status === 'timeout' && styles.statusBadgeTimeout,
                  result.status === 'error' && styles.statusBadgeError,
                ]}>
                <Text size={10} color="white" font="medium">
                  {result.status === 'passed'
                    ? (result.data as any)?.signalReversal
                      ? 'WARNING'
                      : 'PASSED'
                    : getStatusLabel(result.status)}
                </Text>
              </View>
            </View>

            <View style={styles.scanResultReasons}>
              {result.status === 'passed' ? (
                <>
                  <Text
                    size={10}
                    color={
                      (result.data as any)?.signalReversal
                        ? COLORS.textYellow
                        : COLORS.text
                    }
                    font="medium">
                    {(result.data as any)?.signalReversal ? '⚠️' : '✅'}{' '}
                    {result.reasons[0]}
                  </Text>
                  {result.reasons.slice(1, 5).map((reason, reasonIndex) => (
                    <Text key={reasonIndex} size={10} color={COLORS.text}>
                      {reason}
                    </Text>
                  ))}
                  {result.reasons.length > 5 && (
                    <Text size={10} color={COLORS.textDescription}>
                      • ... và {result.reasons.length - 5} lý do khác
                    </Text>
                  )}
                </>
              ) : (
                <>
                  {result.reasons.slice(0, 2).map((reason, reasonIndex) => (
                    <Text
                      key={reasonIndex}
                      size={10}
                      color={COLORS.textDescription}>
                      • {reason}
                    </Text>
                  ))}
                  {result.reasons.length > 2 && (
                    <Text size={10} color={COLORS.textDescription}>
                      • ... và {result.reasons.length - 2} lý do khác
                    </Text>
                  )}
                </>
              )}
            </View>

            {result.data && (
              <View style={styles.scanResultData}>
                {result.status === 'passed' ? (
                  <>
                    <Text size={9} color={COLORS.text} font="medium">
                      📊 Dữ liệu phân tích:
                    </Text>
                    <View style={styles.dataColumns}>
                      <View style={styles.dataColumn}>
                        <Text size={9} color={COLORS.textDescription}>
                          Giá: ${result.data.currentPrice.toFixed(4)}
                        </Text>
                        <Text size={9} color={COLORS.textDescription}>
                          EMA21: ${result.data.ema21.toFixed(4)}
                        </Text>
                        <Text size={9} color={COLORS.textDescription}>
                          EMA50: ${result.data.ema50.toFixed(4)}
                        </Text>
                      </View>
                      <View style={styles.dataColumn}>
                        <Text size={9} color={COLORS.textDescription}>
                          Khoảng cách EMA21:{' '}
                          {result.data.priceDistanceFromEMA21.toFixed(2)}%
                        </Text>
                        <Text size={9} color={COLORS.textDescription}>
                          Độ dốc EMA50: {result.data.ema50Slope.toFixed(2)}%
                        </Text>
                        <Text size={9} color={COLORS.textDescription}>
                          Signal: {result.data.isEMAUptrend ? 'LONG' : 'SHORT'}
                        </Text>
                      </View>
                    </View>
                  </>
                ) : (
                  <View style={styles.dataColumns}>
                    <View style={styles.dataColumn}>
                      <Text size={9} color={COLORS.textDescription}>
                        Giá: ${result.data.currentPrice.toFixed(4)}
                      </Text>
                      <Text size={9} color={COLORS.textDescription}>
                        EMA21: ${result.data.ema21.toFixed(4)}
                      </Text>
                    </View>
                    <View style={styles.dataColumn}>
                      <Text size={9} color={COLORS.textDescription}>
                        EMA50: ${result.data.ema50.toFixed(4)}
                      </Text>
                      <Text size={9} color={COLORS.textDescription}>
                        Signal: {result.data.isEMAUptrend ? 'LONG' : 'SHORT'}
                      </Text>
                    </View>
                  </View>
                )}
              </View>
            )}
          </TouchableOpacity>
        ))}

        {hasMore && (
          <TouchableOpacity
            style={styles.showMoreButton}
            onPress={handleShowMore}>
            <Text size={14} color={COLORS.text} font="medium">
              Xem thêm ({results.length - displayCount} symbols còn lại)
            </Text>
            <Icon name="chevron-down" size={16} color={COLORS.text} />
          </TouchableOpacity>
        )}
      </>
    );
  };

  const renderAllPairs = () => {
    const filteredSymbols = getFilteredSymbols();

    return (
      <ScrollView
        style={styles.tabContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.allPairsContainer}>
          <Text font="bold" size={18} color="white" marginBottom={16 * scaleH}>
            Phân tích tất cả cặp
          </Text>
          {/* Scan Progress */}
          {isScanning && (
            <View style={styles.scanProgressContainer}>
              <View style={styles.scanProgressHeader}>
                <Text font="bold" size={16} color="white">
                  Đang scan...
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {scanProgress.toFixed(0)}%
                </Text>
              </View>
              <View style={styles.progressBar}>
                <View
                  style={[styles.progressFill, {width: `${scanProgress}%`}]}
                />
              </View>
              {currentScanningSymbol && (
                <Text
                  size={12}
                  color={COLORS.textDescription}
                  marginTop={8 * scaleH}>
                  Đang scan: {currentScanningSymbol}
                </Text>
              )}
            </View>
          )}

          {/* Filter Info */}
          {masterScanSettings && (
            <View style={styles.filterInfoContainer}>
              <Text
                size={12}
                color={COLORS.textDescription}
                marginBottom={8 * scaleH}>
                Bộ lọc hiện tại:{' '}
                {masterScanSettings.whitelist &&
                masterScanSettings.whitelist.length > 0
                  ? 'Monitored symbols'
                  : `Market symbols (${marketSymbols.length} symbols)`}
              </Text>
              {masterScanSettings.whitelist &&
                masterScanSettings.whitelist.length > 0 && (
                  <Text size={10} color={COLORS.textGreen}>
                    Whitelist: {masterScanSettings.whitelist.join(', ')}
                  </Text>
                )}
              {masterScanSettings.blacklist &&
                masterScanSettings.blacklist.length > 0 && (
                  <Text size={10} color={COLORS.warning}>
                    Blacklist: {masterScanSettings.blacklist.join(', ')}
                  </Text>
                )}
              {masterScanSettings.minVolume &&
                masterScanSettings.minVolume > 0 && (
                  <Text size={10} color={COLORS.textDescription}>
                    Volume tối thiểu:{' '}
                    {masterScanSettings.minVolume.toLocaleString()}
                  </Text>
                )}

              {/* Logic xử lý và kết quả scan */}
              <View style={styles.scanLogicContainer}>
                <Text
                  font="bold"
                  size={12}
                  color="white"
                  marginBottom={8 * scaleH}>
                  Logic xử lý Trend Strategy:
                </Text>

                <View style={styles.logicItem}>
                  <Text size={10} color={COLORS.textDescription}>
                    • EMA21 &gt; EMA50: Xu hướng tăng
                  </Text>
                </View>
                <View style={styles.logicItem}>
                  <Text size={10} color={COLORS.textDescription}>
                    • EMA21 &lt; EMA50: Xu hướng giảm
                  </Text>
                </View>
                <View style={styles.logicItem}>
                  <Text size={10} color={COLORS.textDescription}>
                    • Giá gần EMA21 (≤0.5%): Tín hiệu vào lệnh
                  </Text>
                </View>
                <View style={styles.logicItem}>
                  <Text size={10} color={COLORS.textDescription}>
                    • EMA50 có độ dốc ≥0.1%: Xu hướng mạnh
                  </Text>
                </View>
                <Text
                  font="bold"
                  size={12}
                  color="white"
                  marginTop={12 * scaleH}
                  marginBottom={8 * scaleH}>
                  Kết quả scan hiện tại:
                </Text>

                <View style={styles.scanResultItem}>
                  <Text size={10} color={COLORS.textDescription}>
                    Tổng symbols được scan:
                  </Text>
                  <Text size={10} color="white" font="medium">
                    {filteredSymbols.length}
                  </Text>
                </View>

                <View style={styles.scanResultItem}>
                  <Text size={10} color={COLORS.textDescription}>
                    Symbols có dữ liệu:
                  </Text>
                  <Text size={10} color={COLORS.textGreen} font="medium">
                    {scanStats.symbolsWithData}
                  </Text>
                </View>

                <View style={styles.scanResultItem}>
                  <Text size={10} color={COLORS.textDescription}>
                    Symbols có tín hiệu LONG/SHORT:
                  </Text>
                  <Text size={10} color="white" font="medium">
                    {
                      Object.values(scanResults).filter(
                        r => r.status === 'passed',
                      ).length
                    }
                  </Text>
                </View>
                <View style={styles.scanResultItem}>
                  <Text size={10} color={COLORS.textDescription}>
                    Symbols không thỏa mãn:
                  </Text>
                  <Text size={10} color="white" font="medium">
                    {
                      Object.values(scanResults).filter(
                        r => r.status === 'failed',
                      ).length
                    }
                  </Text>
                </View>
                <View style={styles.scanResultItem}>
                  <Text size={10} color={COLORS.textDescription}>
                    Symbols lỗi/timeout:
                  </Text>
                  <Text size={10} color="white" font="medium">
                    {
                      Object.values(scanResults).filter(
                        r => r.status === 'timeout' || r.status === 'error',
                      ).length
                    }
                  </Text>
                </View>

                <View style={styles.scanResultItem}>
                  <Text size={10} color={COLORS.textDescription}>
                    Trạng thái scan:
                  </Text>
                  <Text
                    size={10}
                    color={isScanning ? COLORS.textYellow : COLORS.textGreen}
                    font="medium">
                    {isScanning ? 'Đang scan...' : 'Hoàn thành'}
                  </Text>
                </View>

                {/* Thông tin chi tiết cho cặp đang scan */}
                {isScanning && currentScanningSymbol && (
                  <>
                    <Text
                      font="bold"
                      size={12}
                      color="white"
                      marginTop={12 * scaleH}
                      marginBottom={8 * scaleH}>
                      Chi tiết cặp đang scan ({currentScanningSymbol}):
                    </Text>
                    <SymbolDetailDisplay symbol={currentScanningSymbol} />
                  </>
                )}
              </View>
            </View>
          )}
          {/* Danh sách kết quả scan */}
          {Object.keys(scanResults).length > 0 && (
            <>
              {/* Result Tabs */}
              {Object.keys(scanResults).length > 0 && (
                <View style={styles.resultTabsWrapper}>
                  {renderResultTabs()}
                </View>
              )}

              <Text
                font="bold"
                size={12}
                color="white"
                marginTop={12 * scaleH}
                marginBottom={8 * scaleH}>
                Danh sách kết quả scan:
              </Text>

              <ScrollView showsVerticalScrollIndicator={false}>
                {resultTab === 'all'
                  ? // Show all results sorted by status
                    Object.values(scanResults)
                      .sort((a, b) => {
                        const statusOrder = {
                          passed: 0,
                          failed: 1,
                          timeout: 2,
                          error: 3,
                        };
                        return statusOrder[a.status] - statusOrder[b.status];
                      })
                      .map((result, index) => (
                        <TouchableOpacity
                          key={result.symbol}
                          style={[
                            styles.scanResultCard,
                            result.status === 'passed' &&
                              ((result.data as any)?.signalReversal
                                ? styles.scanResultCardWarning
                                : styles.scanResultCardPassed),
                            result.status === 'failed' &&
                              styles.scanResultCardFailed,
                            result.status === 'timeout' &&
                              styles.scanResultCardTimeout,
                            result.status === 'error' &&
                              styles.scanResultCardError,
                          ]}
                          onPress={() => {
                            navigation.navigate('CurrencyDetailScreen', {
                              symbol: result.symbol,
                              data: result,
                            });
                          }}>
                          <View style={styles.scanResultHeader}>
                            <Text size={12} color="white" font="bold">
                              {result.symbol}
                            </Text>
                            <View
                              style={[
                                styles.statusBadge,
                                result.status === 'passed' &&
                                  ((result.data as any)?.signalReversal
                                    ? styles.statusBadgeWarning
                                    : styles.statusBadgePassed),
                                result.status === 'failed' &&
                                  styles.statusBadgeFailed,
                                result.status === 'timeout' &&
                                  styles.statusBadgeTimeout,
                                result.status === 'error' &&
                                  styles.statusBadgeError,
                              ]}>
                              <Text size={10} color="white" font="medium">
                                {result.status === 'passed'
                                  ? (result.data as any)?.signalReversal
                                    ? 'WARNING'
                                    : 'PASSED'
                                  : result.status === 'failed'
                                  ? 'FAILED'
                                  : result.status === 'timeout'
                                  ? 'TIMEOUT'
                                  : 'ERROR'}
                              </Text>
                            </View>
                          </View>

                          <View style={styles.scanResultReasons}>
                            {result.status === 'passed' ? (
                              <>
                                <Text
                                  size={10}
                                  color={
                                    (result.data as any)?.signalReversal
                                      ? COLORS.textYellow
                                      : COLORS.text
                                  }
                                  font="medium">
                                  {(result.data as any)?.signalReversal
                                    ? '⚠️'
                                    : '✅'}{' '}
                                  {result.reasons[0]}
                                </Text>
                                {result.reasons
                                  .slice(1, 5)
                                  .map((reason, reasonIndex) => (
                                    <Text
                                      key={reasonIndex}
                                      size={10}
                                      color={COLORS.text}>
                                      {reason}
                                    </Text>
                                  ))}
                                {result.reasons.length > 5 && (
                                  <Text
                                    size={10}
                                    color={COLORS.textDescription}>
                                    • ... và {result.reasons.length - 5} lý do
                                    khác
                                  </Text>
                                )}
                              </>
                            ) : (
                              <>
                                {result.reasons
                                  .slice(0, 2)
                                  .map((reason, reasonIndex) => (
                                    <Text
                                      key={reasonIndex}
                                      size={10}
                                      color={COLORS.textDescription}>
                                      • {reason}
                                    </Text>
                                  ))}
                                {result.reasons.length > 2 && (
                                  <Text
                                    size={10}
                                    color={COLORS.textDescription}>
                                    • ... và {result.reasons.length - 2} lý do
                                    khác
                                  </Text>
                                )}
                              </>
                            )}
                          </View>

                          {result.data && (
                            <View style={styles.scanResultData}>
                              {result.status === 'passed' ? (
                                <>
                                  <Text
                                    size={9}
                                    color={COLORS.text}
                                    font="medium">
                                    📊 Dữ liệu phân tích:
                                  </Text>
                                  <View style={styles.dataColumns}>
                                    <View style={styles.dataColumn}>
                                      <Text
                                        size={9}
                                        color={COLORS.textDescription}>
                                        Giá: $
                                        {result.data.currentPrice.toFixed(4)}
                                      </Text>
                                      <Text
                                        size={9}
                                        color={COLORS.textDescription}>
                                        EMA21: ${result.data.ema21.toFixed(4)}
                                      </Text>
                                      <Text
                                        size={9}
                                        color={COLORS.textDescription}>
                                        EMA50: ${result.data.ema50.toFixed(4)}
                                      </Text>
                                    </View>
                                    <View style={styles.dataColumn}>
                                      <Text
                                        size={9}
                                        color={COLORS.textDescription}>
                                        Khoảng cách EMA21:{' '}
                                        {result.data.priceDistanceFromEMA21.toFixed(
                                          2,
                                        )}
                                        %
                                      </Text>
                                      <Text
                                        size={9}
                                        color={COLORS.textDescription}>
                                        Độ dốc EMA50:{' '}
                                        {result.data.ema50Slope.toFixed(2)}%
                                      </Text>
                                      <Text
                                        size={9}
                                        color={COLORS.textDescription}>
                                        Signal:{' '}
                                        {result.data.isEMAUptrend
                                          ? 'LONG'
                                          : 'SHORT'}
                                      </Text>
                                    </View>
                                  </View>
                                </>
                              ) : (
                                <View style={styles.dataColumns}>
                                  <View style={styles.dataColumn}>
                                    <Text
                                      size={9}
                                      color={COLORS.textDescription}>
                                      Giá: $
                                      {result.data.currentPrice.toFixed(4)}
                                    </Text>
                                    <Text
                                      size={9}
                                      color={COLORS.textDescription}>
                                      EMA21: ${result.data.ema21.toFixed(4)}
                                    </Text>
                                  </View>
                                  <View style={styles.dataColumn}>
                                    <Text
                                      size={9}
                                      color={COLORS.textDescription}>
                                      EMA50: ${result.data.ema50.toFixed(4)}
                                    </Text>
                                    <Text
                                      size={9}
                                      color={COLORS.textDescription}>
                                      Signal:{' '}
                                      {result.data.isEMAUptrend
                                        ? 'LONG'
                                        : 'SHORT'}
                                    </Text>
                                  </View>
                                </View>
                              )}
                            </View>
                          )}
                        </TouchableOpacity>
                      ))
                  : // Show filtered results by status
                    renderScanResultsByStatus(
                      resultTab as 'passed' | 'failed' | 'timeout' | 'error',
                    )}
              </ScrollView>
            </>
          )}
          {!filteredSymbols.length && (symbolsLoading || marketLoading) ? (
            <View style={styles.emptyBotContainer}>
              <LoadingIcon size={48} color={COLORS.textDescription} />
              <Text
                font="bold"
                size={16}
                color="white"
                marginTop={16 * scaleH}
                center>
                Đang tải symbols...
              </Text>
            </View>
          ) : filteredSymbols.length === 0 ? (
            <View style={styles.emptyBotContainer}>
              <Icon
                name="trending-up"
                size={48}
                color={COLORS.textDescription}
              />
              <Text
                font="bold"
                size={16}
                color="white"
                marginTop={16 * scaleH}
                center>
                Không có symbols nào
              </Text>
              <Text
                size={14}
                color={COLORS.textDescription}
                center
                marginTop={8 * scaleH}>
                Kiểm tra lại bộ lọc hoặc cấu hình scan
              </Text>
            </View>
          ) : isScanning ? (
            <View style={styles.emptyBotContainer}>
              <LoadingIcon size={48} color={COLORS.textDescription} />
              <Text
                font="bold"
                size={16}
                color="white"
                marginTop={16 * scaleH}
                center>
                Đang scan symbols...
              </Text>
            </View>
          ) : (
            <View style={styles.emptyBotContainer}>
              <Icon name="search" size={48} color={COLORS.textDescription} />
              <Text
                font="bold"
                size={16}
                color="white"
                marginTop={16 * scaleH}
                center>
                Không có kết quả
              </Text>
              <Text
                size={14}
                color={COLORS.textDescription}
                center
                marginTop={8 * scaleH}>
                Không tìm thấy symbols nào phù hợp
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    );
  };

  const renderLogs = () => {
    // Filter logs based on selected filter
    const filteredLogs = logs.filter(log => {
      if (logFilter === 'all') return true;
      if (logFilter === 'scan-results') {
        return (
          log.message.includes('PASSED') ||
          log.message.includes('FAILED') ||
          log.message.includes('❌') ||
          log.message.includes('✅')
        );
      }
      if (logFilter === 'technical-analysis') {
        return (
          log.message.includes('📊') ||
          log.message.includes('Dữ liệu') ||
          log.message.includes('EMA') ||
          log.message.includes('Giá')
        );
      }
      if (logFilter === 'errors') {
        return (
          log.type === 'error' ||
          log.message.includes('Timeout') ||
          log.message.includes('Failed') ||
          log.message.includes('❌')
        );
      }
      return true;
    });

    return (
      <ScrollView
        style={styles.tabContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.logsContainer}>
          <Text font="bold" size={18} color="white" marginBottom={16 * scaleH}>
            Logs Scan
          </Text>

          {/* Log Filter */}
          <View style={styles.logFilterContainer}>
            <Text font="bold" size={14} color="white" marginBottom={8 * scaleH}>
              Filter Logs:
            </Text>
            <View style={styles.logFilterButtons}>
              {[
                {key: 'all', label: 'Tất cả'},
                {key: 'scan-results', label: 'Kết quả'},
                {key: 'technical-analysis', label: 'Phân tích'},
                {key: 'errors', label: 'Lỗi'},
              ].map(filter => (
                <TouchableOpacity
                  key={filter.key}
                  style={[
                    styles.logFilterButton,
                    logFilter === filter.key && styles.logFilterButtonActive,
                  ]}
                  onPress={() => setLogFilter(filter.key as any)}>
                  <Text
                    size={12}
                    color={
                      logFilter === filter.key
                        ? 'white'
                        : COLORS.textDescription
                    }
                    font="medium">
                    {filter.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Scan Results Summary */}
          {Object.keys(scanResults).length > 0 && (
            <View style={styles.scanResultsSummary}>
              <Text
                font="bold"
                size={14}
                color="white"
                marginBottom={8 * scaleH}>
                Tóm tắt kết quả scan:
              </Text>
              <View style={styles.summaryRow}>
                <Text size={12} color={COLORS.textDescription}>
                  ✅ Passed:{' '}
                  {
                    Object.values(scanResults).filter(
                      r => r.status === 'passed',
                    ).length
                  }
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  ❌ Failed:{' '}
                  {
                    Object.values(scanResults).filter(
                      r => r.status === 'failed',
                    ).length
                  }
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text size={12} color={COLORS.textDescription}>
                  ⏱️ Timeout:{' '}
                  {
                    Object.values(scanResults).filter(
                      r => r.status === 'timeout',
                    ).length
                  }
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  🚫 Error:{' '}
                  {
                    Object.values(scanResults).filter(r => r.status === 'error')
                      .length
                  }
                </Text>
              </View>
            </View>
          )}

          {/* Scan Progress */}
          {isScanning && (
            <View style={styles.scanProgressContainer}>
              <View style={styles.scanProgressHeader}>
                <Text font="bold" size={16} color="white">
                  Đang scan...
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {scanProgress.toFixed(0)}%
                </Text>
              </View>
              <View style={styles.progressBar}>
                <View
                  style={[styles.progressFill, {width: `${scanProgress}%`}]}
                />
              </View>
              {currentScanningSymbol && (
                <Text
                  size={12}
                  color={COLORS.textDescription}
                  marginTop={8 * scaleH}>
                  Đang scan: {currentScanningSymbol}
                </Text>
              )}
            </View>
          )}

          {/* Logs Header */}
          <View style={styles.logsHeader}>
            <Text font="bold" size={16} color="white">
              Tổng cộng: {filteredLogs.length} logs ({logs.length} tổng)
            </Text>
            <View style={styles.logsActions}>
              <TouchableOpacity
                style={styles.logsActionButton}
                onPress={clearAllLogs}>
                <Icon name="trash-2" size={16} color={COLORS.warning} />
                <Text size={12} color={COLORS.warning} marginLeft={4 * scaleW}>
                  Xóa tất cả
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Logs List */}
          {logs.length === 0 ? (
            <View style={styles.emptyLogsContainer}>
              <Icon name="file" size={48} color={COLORS.textDescription} />
              <Text
                font="bold"
                size={16}
                color="white"
                marginTop={16 * scaleH}
                center>
                Chưa có logs nào
              </Text>
              <Text
                size={14}
                color={COLORS.textDescription}
                center
                marginTop={8 * scaleH}>
                Bắt đầu scan để xem logs
              </Text>
            </View>
          ) : (
            <View style={styles.logsList}>
              {filteredLogs.map((log: any) => (
                <View key={log.id} style={styles.logItem}>
                  <View style={styles.logHeader}>
                    <View
                      style={[
                        styles.logTypeIndicator,
                        {backgroundColor: getLogColor(log.type)},
                      ]}
                    />
                    <Text size={10} color={COLORS.textDescription}>
                      {new Date(log.timestamp).toLocaleString()}
                    </Text>
                    {log.symbol && (
                      <Text
                        size={10}
                        color={COLORS.textDescription}
                        marginLeft={8 * scaleW}>
                        {log.symbol}
                      </Text>
                    )}
                  </View>
                  <Text size={12} color="white" style={styles.logMessage}>
                    {log.message}
                  </Text>
                  {log.details && (
                    <Text
                      size={10}
                      color={COLORS.textDescription}
                      marginTop={4 * scaleH}>
                      {log.details}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    );
  };

  const renderStrategy = () => {
    const currentStrategy = 'Trend'; // Chỉ sử dụng chiến lược Trend

    return (
      <ScrollView
        style={styles.tabContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.strategyContainer}>
          <Text font="bold" size={18} color="white" marginBottom={16 * scaleH}>
            Phân tích chiến lược {currentStrategy}
          </Text>

          {/* Master Settings Display */}
          {masterSettings && (
            <View style={styles.settingsContainer}>
              <Text
                font="bold"
                size={16}
                color="white"
                marginBottom={12 * scaleH}>
                Cài đặt Master
              </Text>

              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  Chiến lược
                </Text>
                <Text size={12} color={COLORS.textGreen}>
                  Trend (EMA 21/50)
                </Text>
              </View>

              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  Risk per Trade
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {masterSettings.settings.riskPerTrade}%
                </Text>
              </View>

              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  Risk Reward Ratio
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {masterSettings.settings.riskRewardRatio}:1
                </Text>
              </View>

              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  Max Drawdown
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {masterSettings.settings.maxDrawdown}%
                </Text>
              </View>

              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  Leverage
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {masterSettings.settings.leverage}x
                </Text>
              </View>

              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  Timeframe chính
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {masterSettings.settings.mainTimeframe}
                </Text>
              </View>

              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  EMA Periods
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {masterSettings.settings.emaSettings?.join(', ') ||
                    '21, 50, 89, 200'}
                </Text>
              </View>

              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  RSI Period
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {masterSettings.settings.rsiPeriod}
                </Text>
              </View>

              <View style={styles.settingItem}>
                <Text size={14} color="white">
                  ADX Period
                </Text>
                <Text size={12} color={COLORS.textDescription}>
                  {masterSettings.settings.adxPeriod}
                </Text>
              </View>
            </View>
          )}

          {/* Bot Statistics */}
          <View style={styles.settingsContainer}>
            <Text
              font="bold"
              size={16}
              color="white"
              marginBottom={12 * scaleH}>
              Thống kê Bot
            </Text>

            <View style={styles.settingItem}>
              <Text size={14} color="white">
                Tổng số bot
              </Text>
              <Text size={12} color={COLORS.textDescription}>
                {bots.length}
              </Text>
            </View>

            <View style={styles.settingItem}>
              <Text size={14} color="white">
                Bot đang chạy
              </Text>
              <Text size={12} color={COLORS.textGreen}>
                {bots.filter(bot => bot.status === 'running').length}
              </Text>
            </View>

            <View style={styles.settingItem}>
              <Text size={14} color="white">
                Tổng P&L
              </Text>
              <Text
                size={12}
                color={stats.totalPnl >= 0 ? COLORS.textGreen : COLORS.warning}>
                ${stats.totalPnl.toFixed(2)}
              </Text>
            </View>

            <View style={styles.settingItem}>
              <Text size={14} color="white">
                Win Rate trung bình
              </Text>
              <Text size={12} color={COLORS.textDescription}>
                {bots.length > 0
                  ? (
                      bots.reduce((sum, bot) => sum + bot.stats.winRate, 0) /
                      bots.length
                    ).toFixed(1)
                  : 0}
                %
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    );
  };

  if (activeExchanges.length === 0) {
    return (
      <LayoutContainer>
        <View style={styles.emptyContainer}>
          <Icon name="alert-circle" size={48} color={COLORS.warning} />
          <Text
            font="bold"
            size={18}
            color="white"
            marginTop={16 * scaleH}
            center>
            Chưa kết nối Exchange
          </Text>
          <Text
            size={14}
            color={COLORS.textDescription}
            center
            marginTop={8 * scaleH}>
            Vui lòng kết nối ít nhất một exchange để sử dụng bot
          </Text>
        </View>
      </LayoutContainer>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'all-pairs':
        return renderAllPairs();
      case 'strategy':
        return renderStrategy();
      case 'logs':
        return renderLogs();
      default:
        return renderAllPairs();
    }
  };

  return (
    <LayoutContainer>
      {renderHeader()}
      {renderTabs()}
      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}>
        {renderContent()}
        <View style={{height: 20 * scaleH}} />
      </ScrollView>

      <BotConfigModal
        visible={showConfigModal}
        onClose={closeConfigModal}
        botId={selectedBot?.id}
        isNewBot={configModalType === 'new'}
      />

      {/* Analytic Detail Modal */}
      <AnalyticDetailModal
        visible={showDetailModal}
        onClose={closeDetailModal}
        botId={selectedBot?.id || ''}
      />

      {/* Symbol Analysis Modal */}
      <SymbolAnalysisModal
        visible={showSymbolModal}
        onClose={closeSymbolModal}
        symbol={selectedSymbol}
      />

      {/* Scan Config Modal */}
      <ScanConfigModal
        visible={showScanConfigModal}
        onClose={closeScanConfigModal}
      />
    </LayoutContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20 * scaleW,
  },
  header: {
    padding: 20 * scaleH,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    padding: 8 * scaleH,
    marginRight: 8 * scaleW,
  },
  headerTitle: {
    textAlign: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButton: {
    padding: 8 * scaleH,
    marginRight: 8 * scaleW,
  },
  scanConfigButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.darkColor,
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 8 * scaleH,
    borderRadius: 8 * scaleH,
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.darkColor,
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 8 * scaleH,
    borderRadius: 8 * scaleH,
    marginRight: 8 * scaleW,
  },
  settingsButton: {
    padding: 8 * scaleH,
  },

  // Bot List Styles
  botListContainer: {
    marginBottom: 20 * scaleH,
  },
  botCard: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 16 * scaleH,
    marginBottom: 12 * scaleH,
  },
  botCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12 * scaleH,
  },
  botInfo: {
    flex: 1,
  },
  botActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8 * scaleH,
    marginLeft: 4 * scaleW,
  },
  botStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12 * scaleH,
  },
  statusIndicator: {
    width: 8 * scaleW,
    height: 8 * scaleW,
    borderRadius: 4 * scaleW,
    marginRight: 6 * scaleW,
  },
  botStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12 * scaleH,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  botControls: {
    flexDirection: 'row',
    gap: 8 * scaleW,
  },
  controlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 8 * scaleH,
    borderRadius: 6 * scaleH,
    flex: 1,
    justifyContent: 'center',
  },
  startButton: {
    backgroundColor: COLORS.textGreen,
  },
  pauseButton: {
    backgroundColor: COLORS.textYellow,
  },
  stopButton: {
    backgroundColor: COLORS.warning,
  },

  // Empty State
  emptyBotContainer: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 40 * scaleH,
    alignItems: 'center',
  },
  createFirstBotButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.buttonColor,
    paddingHorizontal: 20 * scaleW,
    paddingVertical: 12 * scaleH,
    borderRadius: 8 * scaleH,
    marginTop: 20 * scaleH,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.darkerColor,
    borderTopLeftRadius: 20 * scaleH,
    borderTopRightRadius: 20 * scaleH,
    paddingTop: 20 * scaleH,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20 * scaleW,
    paddingBottom: 20 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputPlaceHolder,
  },
  closeButton: {
    padding: 8 * scaleH,
  },
  modalBody: {
    paddingHorizontal: 20 * scaleW,
    paddingVertical: 20 * scaleH,
    maxHeight: 400 * scaleH,
  },
  textInput: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 12 * scaleH,
    color: COLORS.text,
    fontSize: 16 * scaleH,
  },
  modalActions: {
    flexDirection: 'row',
    paddingHorizontal: 20 * scaleW,
    paddingBottom: 20 * scaleH,
    gap: 12 * scaleW,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: COLORS.darkColor,
    paddingVertical: 12 * scaleH,
    borderRadius: 8 * scaleH,
    alignItems: 'center',
  },
  createButton: {
    flex: 1,
    backgroundColor: COLORS.buttonColor,
    paddingVertical: 12 * scaleH,
    borderRadius: 8 * scaleH,
    alignItems: 'center',
  },
  fullConfigButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.darkColor,
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 12 * scaleH,
    borderRadius: 8 * scaleH,
    marginTop: 16 * scaleH,
  },

  // Master Settings Styles
  masterSettingsContainer: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 16 * scaleH,
    marginBottom: 20 * scaleH,
    borderLeftWidth: 4 * scaleW,
    borderLeftColor: COLORS.buttonColor,
  },
  masterSettingsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  configureMasterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.darkColor,
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 8 * scaleH,
    borderRadius: 6 * scaleH,
    marginTop: 12 * scaleH,
  },

  // Stats Styles
  statsContainer: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 20 * scaleH,
    marginBottom: 20 * scaleH,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 8 * scaleH,
    alignItems: 'center',
    marginBottom: 12 * scaleH,
  },

  // Tab styles
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 4 * scaleH,
    marginHorizontal: 20 * scaleW,
    marginBottom: 20 * scaleH,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8 * scaleH,
    borderRadius: 6 * scaleH,
  },
  activeTab: {
    backgroundColor: COLORS.buttonColor,
  },
  tabContent: {
    flex: 1,
  },

  // Analysis specific styles
  analysisStatsContainer: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 20 * scaleH,
    marginBottom: 20 * scaleH,
  },
  allPairsContainer: {
    marginBottom: 20 * scaleH,
  },
  symbolCard: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 16 * scaleH,
    marginBottom: 12 * scaleH,
  },
  symbolCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12 * scaleH,
  },
  symbolCardHeaderRight: {
    alignItems: 'flex-end',
  },
  filterInfoContainer: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 12 * scaleH,
    marginBottom: 16 * scaleH,
  },
  symbolStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  symbolStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  strategyContainer: {
    marginBottom: 20 * scaleH,
  },

  // Existing styles
  settingsContainer: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 20 * scaleH,
    marginBottom: 20 * scaleH,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.darkColor,
  },
  dataContainer: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 20 * scaleH,
    marginBottom: 20 * scaleH,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40 * scaleW,
  },

  // Scan Progress Styles
  scanProgressContainer: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 16 * scaleH,
    marginBottom: 16 * scaleH,
  },
  scanProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12 * scaleH,
  },
  progressBar: {
    height: 8 * scaleH,
    backgroundColor: COLORS.darkColor,
    borderRadius: 4 * scaleH,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.textGreen,
    borderRadius: 4 * scaleH,
  },

  // Scan Logs Styles
  scanLogsContainer: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 16 * scaleH,
    marginBottom: 16 * scaleH,
  },
  scanLogsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12 * scaleH,
  },
  logsScrollView: {
    maxHeight: 200 * scaleH,
  },
  logItem: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 12 * scaleH,
    marginBottom: 8 * scaleH,
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4 * scaleH,
  },
  logTypeIndicator: {
    width: 6 * scaleW,
    height: 6 * scaleW,
    borderRadius: 3 * scaleW,
    marginRight: 8 * scaleW,
  },
  logMessage: {
    flex: 1,
  },

  // Logs Tab Styles
  logsContainer: {
    marginBottom: 20 * scaleH,
  },
  logsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16 * scaleH,
  },
  logsActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logsActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.darkColor,
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 8 * scaleH,
    borderRadius: 6 * scaleH,
  },
  logsList: {
    marginTop: 8 * scaleH,
  },
  emptyLogsContainer: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 40 * scaleH,
    alignItems: 'center',
    marginTop: 20 * scaleH,
  },
  // Suggestions styles
  suggestGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  suggestCard: {
    width: '48%',
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 12 * scaleH,
    marginBottom: 12 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.inputPlaceHolder,
  },
  suggestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8 * scaleH,
  },
  suggestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2 * scaleH,
  },
  suggestTPs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6 * scaleH,
  },
  suggestTPItem: {
    alignItems: 'flex-start',
  },
  suggestReasons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6 * scaleW,
    marginTop: 8 * scaleH,
  },
  reasonPill: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    paddingHorizontal: 8 * scaleW,
    paddingVertical: 4 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.inputPlaceHolder,
  },
  loadingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  // Scan Logic and Results Styles
  scanLogicContainer: {
    paddingTop: 8 * scaleH,
    borderTopWidth: 1,
    borderTopColor: COLORS.darkColor,
  },
  logicItem: {
    marginBottom: 4 * scaleH,
  },
  scanResultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2 * scaleH,
  },
  symbolDetailContainer: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleW,
  },
  detailColumns: {
    flexDirection: 'row',
    gap: 12 * scaleW,
  },
  detailColumn: {
    flex: 1,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2 * scaleH,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8 * scaleH,
  },
  scanResultsList: {
    maxHeight: 200 * scaleH,
    marginTop: 8 * scaleH,
  },
  scanResultCard: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleW,
    padding: 12 * scaleW,
    marginBottom: 8 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  scanResultCardPassed: {
    borderColor: COLORS.textGreen,
    backgroundColor: COLORS.darkColor + '20',
  },
  scanResultCardWarning: {
    borderColor: COLORS.textYellow,
    backgroundColor: COLORS.darkColor + '20',
  },
  scanResultCardFailed: {
    borderColor: COLORS.warning,
    backgroundColor: COLORS.darkColor + '20',
  },
  scanResultCardTimeout: {
    borderColor: COLORS.textDescription,
    backgroundColor: COLORS.darkColor + '20',
  },
  scanResultCardError: {
    borderColor: COLORS.warning,
    backgroundColor: COLORS.darkColor + '20',
  },
  scanResultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8 * scaleH,
  },
  statusBadge: {
    paddingHorizontal: 8 * scaleW,
    paddingVertical: 4 * scaleH,
    borderRadius: 4 * scaleW,
  },
  statusBadgePassed: {
    backgroundColor: COLORS.textGreen,
  },
  statusBadgeWarning: {
    backgroundColor: COLORS.textYellow,
  },
  statusBadgeFailed: {
    backgroundColor: COLORS.warning,
  },
  statusBadgeTimeout: {
    backgroundColor: COLORS.textDescription,
  },
  statusBadgeError: {
    backgroundColor: COLORS.warning,
  },
  scanResultReasons: {
    marginBottom: 8 * scaleH,
  },
  scanResultData: {
    paddingTop: 8 * scaleH,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  dataColumns: {
    flexDirection: 'row',
    gap: 12 * scaleW,
    marginTop: 4 * scaleH,
  },
  dataColumn: {
    flex: 1,
  },
  logFilterContainer: {
    marginBottom: 16 * scaleH,
  },
  logFilterButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8 * scaleW,
  },
  logFilterButton: {
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 6 * scaleH,
    borderRadius: 16 * scaleW,
    backgroundColor: COLORS.darkColor,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  logFilterButtonActive: {
    backgroundColor: COLORS.primaryColor,
    borderColor: COLORS.primaryColor,
  },
  scanResultsSummary: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleW,
    padding: 12 * scaleW,
    marginBottom: 16 * scaleH,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4 * scaleH,
  },
  // Result Tabs Styles
  resultTabsWrapper: {
    marginBottom: 16 * scaleH,
  },
  resultTabsScrollContainer: {
    marginHorizontal: -20 * scaleW,
  },
  resultTabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20 * scaleW,
    gap: 8 * scaleW,
  },
  resultTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 8 * scaleH,
    borderRadius: 16 * scaleW,
    backgroundColor: COLORS.darkColor,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeResultTab: {
    backgroundColor: COLORS.buttonColor,
    borderColor: COLORS.buttonColor,
  },
  showMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.darkColor,
    paddingVertical: 12 * scaleH,
    paddingHorizontal: 16 * scaleW,
    borderRadius: 8 * scaleH,
    marginBottom: 16 * scaleH,
    marginTop: 8 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.textGreen,
  },
});

export default AnalyticScreen;
