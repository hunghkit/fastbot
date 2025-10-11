import {createSelector} from '@reduxjs/toolkit';
import {RootState} from '../../store';

// Base selector
const selectBotManagementState = (state: RootState) => state.botManagement;

// Master Settings Selectors
export const selectMasterSettings = createSelector(
  [selectBotManagementState],
  state => state.masterSettings,
);

export const selectMasterSettingsData = createSelector(
  [selectMasterSettings],
  masterSettings => masterSettings?.settings || null,
);

// Bot Selectors
export const selectAllBots = createSelector(
  [selectBotManagementState],
  state => state.bots,
);

export const selectBotById = createSelector(
  [selectAllBots, (_: RootState, botId: string) => botId],
  (bots, botId) => bots.find(bot => bot.id === botId),
);

export const selectBotsByStatus = createSelector(
  [
    selectAllBots,
    (_: RootState, status: 'stopped' | 'running' | 'paused') => status,
  ],
  (bots, status) => bots.filter(bot => bot.status === status),
);

export const selectRunningBots = createSelector([selectAllBots], bots =>
  bots.filter(bot => bot.status === 'running'),
);

export const selectStoppedBots = createSelector([selectAllBots], bots =>
  bots.filter(bot => bot.status === 'stopped'),
);

export const selectPausedBots = createSelector([selectAllBots], bots =>
  bots.filter(bot => bot.status === 'paused'),
);

// Bot Statistics Selectors
export const selectBotStats = createSelector([selectAllBots], bots => {
  const totalBots = bots.length;
  const runningBots = bots.filter(bot => bot.status === 'running').length;
  const stoppedBots = bots.filter(bot => bot.status === 'stopped').length;
  const pausedBots = bots.filter(bot => bot.status === 'paused').length;

  const totalPnl = bots.reduce((sum, bot) => sum + bot.stats.totalPnl, 0);
  const totalTrades = bots.reduce((sum, bot) => sum + bot.stats.totalTrades, 0);
  const totalDailyPnl = bots.reduce((sum, bot) => sum + bot.stats.dailyPnl, 0);

  const avgWinRate =
    totalBots > 0
      ? bots.reduce((sum, bot) => sum + bot.stats.winRate, 0) / totalBots
      : 0;

  const totalActivePositions = bots.reduce(
    (sum, bot) => sum + bot.stats.activePositions,
    0,
  );
  const totalActiveOrders = bots.reduce(
    (sum, bot) => sum + bot.stats.activeOrders,
    0,
  );

  return {
    totalBots,
    runningBots,
    stoppedBots,
    pausedBots,
    totalPnl,
    totalTrades,
    totalDailyPnl,
    avgWinRate,
    totalActivePositions,
    totalActiveOrders,
  };
});

export const selectTopPerformingBots = createSelector([selectAllBots], bots =>
  [...bots].sort((a, b) => b.stats.totalPnl - a.stats.totalPnl).slice(0, 5),
);

export const selectWorstPerformingBots = createSelector([selectAllBots], bots =>
  [...bots].sort((a, b) => a.stats.totalPnl - b.stats.totalPnl).slice(0, 5),
);

// Bot Settings Selectors
export const selectBotSettingsById = createSelector(
  [selectBotById],
  bot => bot?.settings || null,
);

export const selectBotsByExchange = createSelector(
  [selectAllBots, (_: RootState, exchange: string) => exchange],
  (bots, exchange) => bots.filter(bot => bot.exchange === exchange),
);

export const selectBotsBySymbol = createSelector(
  [selectAllBots, (_: RootState, symbol: string) => symbol],
  (bots, symbol) => bots.filter(bot => bot.symbol === symbol),
);

// Loading and Error Selectors
export const selectBotManagementLoading = createSelector(
  [selectBotManagementState],
  state => state.isLoading,
);

export const selectBotManagementError = createSelector(
  [selectBotManagementState],
  state => state.error,
);

// Utility Selectors
export const selectHasBots = createSelector(
  [selectAllBots],
  bots => bots.length > 0,
);

export const selectHasMasterSettings = createSelector(
  [selectMasterSettings],
  masterSettings => masterSettings !== null,
);

export const selectBotCount = createSelector(
  [selectAllBots],
  bots => bots.length,
);

export const selectBotNames = createSelector([selectAllBots], bots =>
  bots.map(bot => bot.name),
);

// Bot Performance Analysis
export const selectBotPerformanceAnalysis = createSelector(
  [selectAllBots],
  bots => {
    if (bots.length === 0) {
      return {
        profitableBots: 0,
        losingBots: 0,
        breakEvenBots: 0,
        avgPnl: 0,
        bestBot: null,
        worstBot: null,
      };
    }

    const profitableBots = bots.filter(bot => bot.stats.totalPnl > 0).length;
    const losingBots = bots.filter(bot => bot.stats.totalPnl < 0).length;
    const breakEvenBots = bots.filter(bot => bot.stats.totalPnl === 0).length;

    const avgPnl =
      bots.reduce((sum, bot) => sum + bot.stats.totalPnl, 0) / bots.length;

    const bestBot = bots.reduce((best, current) =>
      current.stats.totalPnl > best.stats.totalPnl ? current : best,
    );

    const worstBot = bots.reduce((worst, current) =>
      current.stats.totalPnl < worst.stats.totalPnl ? current : worst,
    );

    return {
      profitableBots,
      losingBots,
      breakEvenBots,
      avgPnl,
      bestBot,
      worstBot,
    };
  },
);
