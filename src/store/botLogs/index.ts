import {createSlice, PayloadAction} from '@reduxjs/toolkit';

// Bot Log State Interface
export interface BotLogsState {
  logs: BotLog[];
  isLoading: boolean;
  error: string | null;
}

export interface BotLog {
  id: string;
  botId: string;
  timestamp: string;
  level: 'info' | 'warning' | 'error' | 'success';
  category: 'analysis' | 'calculation' | 'trade' | 'system' | 'strategy';
  message: string;
  data?: any;
  details?: string;
}

const initialState: BotLogsState = {
  logs: [],
  isLoading: false,
  error: null,
};

const botLogsSlice = createSlice({
  name: 'botLogs',
  initialState,
  reducers: {
    // Add a new log entry
    addLog: (
      state,
      action: PayloadAction<Omit<BotLog, 'id' | 'timestamp'>>,
    ) => {
      const newLog: BotLog = {
        ...action.payload,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
      };

      // Keep only last 1000 logs to prevent memory issues
      state.logs.unshift(newLog);
      if (state.logs.length > 1000) {
        state.logs = state.logs.slice(0, 1000);
      }
    },

    // Add multiple logs at once
    addLogs: (
      state,
      action: PayloadAction<Omit<BotLog, 'id' | 'timestamp'>[]>,
    ) => {
      const newLogs: BotLog[] = action.payload.map(log => ({
        ...log,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
      }));

      state.logs.unshift(...newLogs);
      if (state.logs.length > 1000) {
        state.logs = state.logs.slice(0, 1000);
      }
    },

    // Clear logs for a specific bot
    clearBotLogs: (state, action: PayloadAction<string>) => {
      state.logs = state.logs.filter(log => log.botId !== action.payload);
    },

    // Clear all logs
    clearAllLogs: state => {
      state.logs = [];
    },

    // Set loading state
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    // Set error state
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    // Clear error state
    clearError: state => {
      state.error = null;
    },
  },
});

export const {
  addLog,
  addLogs,
  clearBotLogs,
  clearAllLogs,
  setLoading,
  setError,
  clearError,
} = botLogsSlice.actions;

export default botLogsSlice.reducer;
