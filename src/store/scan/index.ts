import {createSlice, PayloadAction} from '@reduxjs/toolkit';

// Scan Settings Interface
export interface ScanSettings {
  // General Settings
  scanInterval: number; // minutes
  autoScan: boolean;
  scanAllPairs: boolean;

  // Technical Analysis Settings
  timeframe: string;
  emaPeriods: number[];
  rsiPeriod: number;
  rsiOverbought: number;
  rsiOversold: number;
  adxPeriod: number;
  adxThreshold: number;

  // Signal Settings
  minVolume: number;
  priceChangeThreshold: number;
  breakoutThreshold: number;

  // Filter Settings
  whitelist: string[];
  blacklist: string[];
  minVolume: number;

  // Notification Settings
  enableNotifications: boolean;
  telegramAlerts: boolean;
  discordAlerts: boolean;
}

export interface ScanLog {
  id: string;
  timestamp: string;
  symbol?: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  details?: string;
}

export interface ScanState {
  // Master scan settings (default for all symbols)
  masterSettings: ScanSettings | null;

  // Symbol-specific settings (overrides master settings)
  symbolSettings: Record<string, ScanSettings>;

  // Scan logs
  logs: ScanLog[];

  // Scan status
  isScanning: boolean;
  scanProgress: number; // 0-100
  currentScanningSymbol?: string;

  // Error handling
  error: string | null;
}

const defaultScanSettings: ScanSettings = {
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
  priceChangeThreshold: 5,
  breakoutThreshold: 2,
  whitelist: ['BTCUSDT', 'ETHUSDT', 'ADAUSDT'],
  blacklist: ['DOGEUSDT'],
  minVolume: 100000000,
  enableNotifications: true,
  telegramAlerts: false,
  discordAlerts: false,
};

const initialState: ScanState = {
  masterSettings: null,
  symbolSettings: {},
  logs: [],
  isScanning: false,
  scanProgress: 0,
  currentScanningSymbol: undefined,
  error: null,
};

const scanSlice = createSlice({
  name: 'scan',
  initialState,
  reducers: {
    // Master Settings Actions
    setMasterSettings: (state, action: PayloadAction<ScanSettings>) => {
      state.masterSettings = action.payload;
    },

    updateMasterSettings: (
      state,
      action: PayloadAction<Partial<ScanSettings>>,
    ) => {
      if (state.masterSettings) {
        state.masterSettings = {...state.masterSettings, ...action.payload};
      } else {
        state.masterSettings = {...defaultScanSettings, ...action.payload};
      }
    },

    // Symbol Settings Actions
    setSymbolSettings: (
      state,
      action: PayloadAction<{symbol: string; settings: ScanSettings}>,
    ) => {
      state.symbolSettings[action.payload.symbol] = action.payload.settings;
    },

    updateSymbolSettings: (
      state,
      action: PayloadAction<{symbol: string; settings: Partial<ScanSettings>}>,
    ) => {
      const {symbol, settings} = action.payload;
      if (state.symbolSettings[symbol]) {
        state.symbolSettings[symbol] = {
          ...state.symbolSettings[symbol],
          ...settings,
        };
      } else {
        state.symbolSettings[symbol] = {...defaultScanSettings, ...settings};
      }
    },

    removeSymbolSettings: (state, action: PayloadAction<string>) => {
      delete state.symbolSettings[action.payload];
    },

    // Scan Control Actions
    startScan: state => {
      state.isScanning = true;
      state.scanProgress = 0;
      state.currentScanningSymbol = undefined;
      state.error = null;
    },

    stopScan: state => {
      state.isScanning = false;
      state.scanProgress = 0;
      state.currentScanningSymbol = undefined;
    },

    updateScanProgress: (
      state,
      action: PayloadAction<{progress: number; currentSymbol?: string}>,
    ) => {
      state.scanProgress = action.payload.progress;
      state.currentScanningSymbol = action.payload.currentSymbol;
    },

    // Log Actions
    addLog: (
      state,
      action: PayloadAction<Omit<ScanLog, 'id' | 'timestamp'>>,
    ) => {
      const log: ScanLog = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        ...action.payload,
      };
      state.logs.unshift(log);

      // Keep only last 100 logs
      if (state.logs.length > 100) {
        state.logs = state.logs.slice(0, 100);
      }
    },

    clearLogs: state => {
      state.logs = [];
    },

    // Error Actions
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    // Initialize from master bot settings
    initializeFromMasterBot: (state, action: PayloadAction<any>) => {
      const masterBotSettings = action.payload;
      if (masterBotSettings?.settings) {
        const scanSettings: ScanSettings = {
          scanInterval: 5,
          autoScan: true,
          scanAllPairs: true,
          timeframe: masterBotSettings.settings.mainTimeframe || '1h',
          emaPeriods: masterBotSettings.settings.emaSettings || [
            21, 50, 89, 200,
          ],
          rsiPeriod: masterBotSettings.settings.rsiPeriod || 14,
          rsiOverbought: masterBotSettings.settings.rsiOverbought || 70,
          rsiOversold: masterBotSettings.settings.rsiOversold || 30,
          adxPeriod: masterBotSettings.settings.adxPeriod || 14,
          adxThreshold: masterBotSettings.settings.adxThreshold || 25,
          minVolume: 1000000,
          priceChangeThreshold: 5,
          breakoutThreshold: 2,
          whitelist: masterBotSettings.settings.whitelist || [
            'BTCUSDT',
            'ETHUSDT',
            'ADAUSDT',
          ],
          blacklist: masterBotSettings.settings.blacklist || ['DOGEUSDT'],
          minVolume: 100000000,
          enableNotifications:
            masterBotSettings.settings.telegramAlerts || false,
          telegramAlerts: masterBotSettings.settings.telegramAlerts || false,
          discordAlerts: masterBotSettings.settings.discordAlerts || false,
        };
        state.masterSettings = scanSettings;
      }
    },
  },
});

export const {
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
} = scanSlice.actions;

export default scanSlice.reducer;
