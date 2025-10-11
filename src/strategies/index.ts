// Export all strategy classes and interfaces
export {BaseStrategy} from './BaseStrategy';
export type {
  StrategyConfig,
  TradingSignal,
  MarketData,
  StrategyResult,
} from './BaseStrategy';

export {TrendFollowingStrategy} from './TrendFollowingStrategy';

export {DCAStrategy} from './DCAStrategy';
export type {DCAConfig} from './DCAStrategy';

export {GridTradingStrategy} from './GridTradingStrategy';
export type {GridConfig} from './GridTradingStrategy';

export {ScalpingStrategy} from './ScalpingStrategy';

export {SwingTradingStrategy} from './SwingTradingStrategy';

export {
  StrategyManager,
  createStrategyManager,
  defaultStrategyConfig,
} from './StrategyManager';
export type {StrategyManagerConfig} from './StrategyManager';

// Strategy factory function
export function createStrategy(
  strategyType: string,
  config: StrategyConfig | DCAConfig | GridConfig,
): BaseStrategy | null {
  switch (strategyType.toLowerCase()) {
    case 'trend':
    case 'trendfollowing':
      return new TrendFollowingStrategy(config);

    case 'dca':
      return new DCAStrategy(config as DCAConfig);

    case 'grid':
    case 'gridtrading':
      return new GridTradingStrategy(config as GridConfig);

    case 'scalping':
      return new ScalpingStrategy(config);

    case 'swing':
    case 'swingtrading':
      return new SwingTradingStrategy(config);

    default:
      console.warn(`Unknown strategy type: ${strategyType}`);
      return null;
  }
}

// Available strategy types
export const AVAILABLE_STRATEGIES = [
  'Trend',
  'DCA',
  'Grid',
  'Scalping',
  'Swing',
] as const;

export type StrategyType = (typeof AVAILABLE_STRATEGIES)[number];

// Strategy descriptions
export const STRATEGY_DESCRIPTIONS: Record<StrategyType, string> = {
  Trend:
    'Chiến lược theo dõi xu hướng sử dụng EMA, RSI và ADX để xác định điểm vào lệnh theo xu hướng chính của thị trường.',
  DCA: 'Chiến lược DCA mua định kỳ với giá trung bình, giảm thiểu rủi ro bằng cách phân tán đầu tư theo thời gian và giá.',
  Grid: 'Chiến lược Grid Trading tạo lưới các lệnh mua/bán tại các mức giá cách đều nhau để tận dụng biến động giá.',
  Scalping:
    'Chiến lược Scalping giao dịch nhanh với lợi nhuận nhỏ, tận dụng biến động giá ngắn hạn và volume cao.',
  Swing:
    'Chiến lược Swing Trading nắm bắt các sóng giá trung hạn, sử dụng phân tích swing highs/lows và các chỉ báo kỹ thuật.',
};

// Strategy requirements
export const STRATEGY_REQUIREMENTS: Record<StrategyType, string[]> = {
  Trend: ['EMA', 'RSI', 'ADX'],
  DCA: ['EMA', 'RSI'],
  Grid: ['EMA', 'RSI'],
  Scalping: ['EMA', 'RSI'],
  Swing: ['EMA', 'RSI', 'ADX'],
};
