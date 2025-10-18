import {useCallback} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {
  setMasterSettings,
  updateMasterSettings,
  clearMasterSettings,
  addBot,
  updateBot,
  deleteBot,
  updateBotStatus,
  updateBotSettings,
  updateBotStats,
  cloneMasterSettingsToBot,
  createBotFromMaster,
  setLoading,
  setError,
  clearError,
  resetBotManagement,
} from './index';
import {
  selectAllBots,
  selectBotById,
  selectBotsByStatus,
  selectRunningBots,
  selectStoppedBots,
  selectPausedBots,
  selectBotStats,
  selectTopPerformingBots,
  selectWorstPerformingBots,
  selectBotSettingsById,
  selectBotsByExchange,
  selectBotsBySymbol,
  selectBotManagementLoading,
  selectBotManagementError,
  selectHasBots,
  selectHasMasterSettings,
  selectBotCount,
  selectBotNames,
  selectBotPerformanceAnalysis,
  selectMasterSettings,
  selectMasterSettingsData,
} from './selectors';
import {Bot, BotSettings, MasterBotSettings, BotStats} from './index';

// Main Bot Management Hook
export const useBotManagement = () => {
  const dispatch = useDispatch();

  // Master Settings Actions
  const setMasterSettingsAction = useCallback(
    (settings: MasterBotSettings) => {
      dispatch(setMasterSettings(settings));
    },
    [dispatch],
  );

  const updateMasterSettingsAction = useCallback(
    (settings: Partial<BotSettings>) => {
      dispatch(updateMasterSettings(settings));
    },
    [dispatch],
  );

  const clearMasterSettingsAction = useCallback(() => {
    dispatch(clearMasterSettings());
  }, [dispatch]);

  // Bot CRUD Actions
  const addBotAction = useCallback(
    (bot: Omit<Bot, 'id' | 'createdAt' | 'lastActive'>) => {
      dispatch(addBot(bot));
    },
    [dispatch],
  );

  const updateBotAction = useCallback(
    (id: string, updates: Partial<Bot>) => {
      dispatch(updateBot({id, updates}));
    },
    [dispatch],
  );

  const deleteBotAction = useCallback(
    (id: string) => {
      dispatch(deleteBot(id));
    },
    [dispatch],
  );

  const updateBotStatusAction = useCallback(
    (id: string, status: 'stopped' | 'running' | 'paused') => {
      dispatch(updateBotStatus({id, status}));
    },
    [dispatch],
  );

  const updateBotSettingsAction = useCallback(
    (id: string, settings: Partial<BotSettings>) => {
      dispatch(updateBotSettings({id, settings}));
    },
    [dispatch],
  );

  const updateBotStatsAction = useCallback(
    (id: string, stats: Partial<BotStats>) => {
      dispatch(updateBotStats({id, stats}));
    },
    [dispatch],
  );

  // Bulk Actions
  const cloneMasterSettingsToBotAction = useCallback(
    (botId: string, botName: string) => {
      dispatch(cloneMasterSettingsToBot({botId, botName}));
    },
    [dispatch],
  );

  const createBotFromMasterAction = useCallback(
    (name: string, exchange: string, symbol: string, customSettings?: any) => {
      dispatch(createBotFromMaster({name, exchange, symbol, customSettings}));
    },
    [dispatch],
  );

  // Loading and Error Actions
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

  // Reset Action
  const resetBotManagementAction = useCallback(() => {
    dispatch(resetBotManagement());
  }, [dispatch]);

  return {
    // Master Settings
    setMasterSettings: setMasterSettingsAction,
    updateMasterSettings: updateMasterSettingsAction,
    clearMasterSettings: clearMasterSettingsAction,

    // Bot CRUD
    addBot: addBotAction,
    updateBot: updateBotAction,
    deleteBot: deleteBotAction,
    updateBotStatus: updateBotStatusAction,
    updateBotSettings: updateBotSettingsAction,
    updateBotStats: updateBotStatsAction,

    // Bulk Actions
    cloneMasterSettingsToBot: cloneMasterSettingsToBotAction,
    createBotFromMaster: createBotFromMasterAction,

    // Loading and Error
    setLoading: setLoadingAction,
    setError: setErrorAction,
    clearError: clearErrorAction,

    // Reset
    resetBotManagement: resetBotManagementAction,
  };
};

// Bot Data Hooks
export const useBots = () => {
  const bots = useSelector(selectAllBots);
  const hasBots = useSelector(selectHasBots);
  const botCount = useSelector(selectBotCount);
  const botNames = useSelector(selectBotNames);

  return {
    bots,
    hasBots,
    botCount,
    botNames,
  };
};

export const useBotById = (botId: string) => {
  const bot = useSelector(state => selectBotById(state, botId));
  const settings = useSelector(state => selectBotSettingsById(state, botId));

  return {
    bot,
    settings,
  };
};

export const useBotsByStatus = (status: 'stopped' | 'running' | 'paused') => {
  return useSelector(state => selectBotsByStatus(state, status));
};

export const useRunningBots = () => {
  return useSelector(selectRunningBots);
};

export const useStoppedBots = () => {
  return useSelector(selectStoppedBots);
};

export const usePausedBots = () => {
  return useSelector(selectPausedBots);
};

export const useBotStats = () => {
  return useSelector(selectBotStats);
};

export const useTopPerformingBots = () => {
  return useSelector(selectTopPerformingBots);
};

export const useWorstPerformingBots = () => {
  return useSelector(selectWorstPerformingBots);
};

export const useBotsByExchange = (exchange: string) => {
  return useSelector(state => selectBotsByExchange(state, exchange));
};

export const useBotsBySymbol = (symbol: string) => {
  return useSelector(state => selectBotsBySymbol(state, symbol));
};

export const useBotPerformanceAnalysis = () => {
  return useSelector(selectBotPerformanceAnalysis);
};

// Master Settings Hooks
export const useMasterSettings = () => {
  const masterSettings = useSelector(selectMasterSettings);
  const masterSettingsData = useSelector(selectMasterSettingsData);
  const hasMasterSettings = useSelector(selectHasMasterSettings);

  return {
    masterSettings,
    masterSettingsData,
    hasMasterSettings,
  };
};

// Loading and Error Hooks
export const useBotManagementLoading = () => {
  return useSelector(selectBotManagementLoading);
};

export const useBotManagementError = () => {
  return useSelector(selectBotManagementError);
};

// Combined Hook for Bot Management
export const useBotManagementWithData = () => {
  const actions = useBotManagement();
  const data = useBots();
  const stats = useBotStats();
  const masterSettings = useMasterSettings();
  const loading = useBotManagementLoading();
  const error = useBotManagementError();

  return {
    ...actions,
    ...data,
    stats,
    masterSettings,
    loading,
    error,
  };
};
