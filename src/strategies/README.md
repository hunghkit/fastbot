# Bot Trading Strategies

Hệ thống chiến lược trading bot với 5 chiến lược chính được implement đầy đủ.

## 📁 Cấu trúc thư mục

```
src/strategies/
├── BaseStrategy.ts           # Base class cho tất cả strategies
├── TrendFollowingStrategy.ts # Chiến lược theo dõi xu hướng
├── DCAStrategy.ts           # Chiến lược Dollar Cost Averaging
├── GridTradingStrategy.ts    # Chiến lược Grid Trading
├── ScalpingStrategy.ts      # Chiến lược Scalping
├── SwingTradingStrategy.ts   # Chiến lược Swing Trading
├── StrategyManager.ts       # Quản lý và điều phối các strategies
├── index.ts                 # Export tất cả strategies
└── README.md               # Tài liệu hướng dẫn
```

## 🎯 Các chiến lược có sẵn

### 1. **Trend Following Strategy**

- **Mô tả**: Theo dõi xu hướng thị trường sử dụng EMA, RSI và ADX
- **Chỉ báo**: EMA (34, 89, 200), RSI, ADX
- **Phù hợp**: Thị trường có xu hướng rõ ràng
- **Timeframe**: 1h, 4h, 1d

### 2. **DCA Strategy (Dollar Cost Averaging)**

- **Mô tả**: Mua định kỳ với giá trung bình, giảm thiểu rủi ro
- **Chỉ báo**: EMA, RSI
- **Phù hợp**: Thị trường biến động, đầu tư dài hạn
- **Timeframe**: 1h, 4h, 1d

### 3. **Grid Trading Strategy**

- **Mô tả**: Tạo lưới các lệnh mua/bán tại các mức giá cách đều nhau
- **Chỉ báo**: EMA, RSI
- **Phù hợp**: Thị trường sideway, biến động trong range
- **Timeframe**: 15m, 1h, 4h

### 4. **Scalping Strategy**

- **Mô tả**: Giao dịch nhanh với lợi nhuận nhỏ
- **Chỉ báo**: EMA, RSI
- **Phù hợp**: Thị trường có volume cao, biến động nhanh
- **Timeframe**: 15m, 30m

### 5. **Swing Trading Strategy**

- **Mô tả**: Nắm bắt các sóng giá trung hạn
- **Chỉ báo**: EMA, RSI, ADX
- **Phù hợp**: Thị trường có sóng giá rõ ràng
- **Timeframe**: 4h, 1d

## 🚀 Cách sử dụng

### 1. **Sử dụng Strategy Manager**

```typescript
import {StrategyManager, defaultStrategyConfig} from './strategies';

// Tạo Strategy Manager với config mặc định
const strategyManager = new StrategyManager(defaultStrategyConfig);

// Chọn chiến lược
strategyManager.setStrategy('Trend');

// Phân tích thị trường
const marketData = [
  {
    symbol: 'BTCUSDT',
    timeframe: '1h',
    open: 50000,
    high: 51000,
    low: 49500,
    close: 50500,
    volume: 1000000,
    timestamp: Date.now(),
  },
  // ... more data
];

const result = strategyManager.analyze(marketData);
console.log(result.signal); // { action: 'BUY' | 'SELL' | 'HOLD', confidence: 85, ... }
```

### 2. **Sử dụng chiến lược riêng lẻ**

```typescript
import {TrendFollowingStrategy, StrategyConfig} from './strategies';

const config: StrategyConfig = {
  strategyType: 'Trend',
  mainTimeframe: '1h',
  emaSettings: [34, 89, 200],
  rsiPeriod: 14,
  rsiOverbought: 70,
  rsiOversold: 30,
  adxPeriod: 14,
  adxThreshold: 25,
  volumeBreakout: true,
  avoidSideway: true,
  multiTimeframe: false,
  supplyLevels: [],
  demandLevels: [],
  supplyStrength: 50,
  demandStrength: 50,
};

const strategy = new TrendFollowingStrategy(config);
const result = strategy.analyze(marketData);
```

### 3. **Phân tích đa chiến lược**

```typescript
// Phân tích tất cả chiến lược
const allResults = strategyManager.analyzeAllStrategies(marketData);

// Lấy tín hiệu consensus
const consensusSignal = strategyManager.getConsensusSignal(marketData);

// So sánh các chiến lược
const comparison = strategyManager.compareStrategies(marketData);
```

## ⚙️ Cấu hình chiến lược

### **StrategyConfig (Base)**

```typescript
interface StrategyConfig {
  strategyType: string;
  mainTimeframe: string;
  emaSettings: number[];
  rsiPeriod: number;
  rsiOverbought: number;
  rsiOversold: number;
  adxPeriod: number;
  adxThreshold: number;
  volumeBreakout: boolean;
  avoidSideway: boolean;
  multiTimeframe: boolean;
  supplyLevels: number[];
  demandLevels: number[];
  supplyStrength: number;
  demandStrength: number;
}
```

### **DCAConfig**

```typescript
interface DCAConfig extends StrategyConfig {
  dcaLevels: number; // Số cấp độ DCA
  dcaStepPercent: number; // Phần trăm bước DCA
  dcaMaxLevels: number; // Số cấp độ tối đa
}
```

### **GridConfig**

```typescript
interface GridConfig extends StrategyConfig {
  gridSpacing: number; // Khoảng cách lưới (%)
  gridLevels: number; // Số cấp độ lưới
  gridRebalancePercent: number; // Phần trăm tái cân bằng
}
```

## 📊 Kết quả phân tích

### **StrategyResult**

```typescript
interface StrategyResult {
  signal: TradingSignal;
  analysis: {
    trend: 'UP' | 'DOWN' | 'SIDEWAYS';
    strength: number;
    volumeAnalysis: string;
    supportResistance: {
      support: number[];
      resistance: number[];
    };
  };
}
```

### **TradingSignal**

```typescript
interface TradingSignal {
  action: 'BUY' | 'SELL' | 'HOLD';
  confidence: number; // 0-100
  reason: string; // Lý do tín hiệu
  entryPrice?: number; // Giá vào lệnh
  stopLoss?: number; // Stop loss
  takeProfit?: number[]; // Take profit levels
  timestamp: number; // Thời gian tín hiệu
}
```

## 🔧 Tùy chỉnh chiến lược

### **Tạo chiến lược mới**

```typescript
import {BaseStrategy, StrategyConfig, StrategyResult} from './BaseStrategy';

export class CustomStrategy extends BaseStrategy {
  constructor(config: StrategyConfig) {
    super(config, 'Custom Strategy');
  }

  getDescription(): string {
    return 'Mô tả chiến lược tùy chỉnh';
  }

  getRequiredIndicators(): string[] {
    return ['EMA', 'RSI'];
  }

  analyze(marketData: MarketData[]): StrategyResult {
    // Implement logic phân tích
    // ...
  }
}
```

### **Cập nhật cấu hình**

```typescript
// Cập nhật cấu hình chiến lược
const newConfig = {
  ...currentConfig,
  rsiOverbought: 75,
  rsiOversold: 25,
};

strategyManager.updateStrategyConfig('Trend', newConfig);
```

## 📈 Theo dõi hiệu suất

```typescript
// Theo dõi hiệu suất chiến lược
strategyManager.trackStrategyPerformance(
  'Trend',
  signal,
  'PROFIT', // 'PROFIT' | 'LOSS' | 'BREAKEVEN'
);
```

## 🎛️ Quản lý trạng thái

```typescript
// Reset chiến lược
strategyManager.resetStrategy('DCA');
strategyManager.resetAllStrategies();

// Export/Import cấu hình
const config = strategyManager.exportConfig();
strategyManager.importConfig(newConfig);
```

## 📝 Lưu ý quan trọng

1. **Dữ liệu thị trường**: Cần đảm bảo có đủ dữ liệu lịch sử để tính toán các chỉ báo
2. **Timeframe**: Mỗi chiến lược có timeframe phù hợp khác nhau
3. **Risk Management**: Luôn sử dụng stop loss và take profit
4. **Backtesting**: Nên test chiến lược trên dữ liệu lịch sử trước khi sử dụng thực tế
5. **Monitoring**: Theo dõi hiệu suất và điều chỉnh tham số khi cần thiết

## 🔄 Tích hợp với Bot

```typescript
// Trong Bot component
import {StrategyManager, defaultStrategyConfig} from '../strategies';

const BotComponent = () => {
  const [strategyManager] = useState(
    () => new StrategyManager(defaultStrategyConfig),
  );

  useEffect(() => {
    // Cập nhật chiến lược từ settings
    const strategyType = botSettings.strategyType;
    strategyManager.setStrategy(strategyType);

    // Phân tích và tạo tín hiệu
    const result = strategyManager.analyze(marketData);

    if (result.signal.action !== 'HOLD') {
      // Thực hiện giao dịch
      executeTrade(result.signal);
    }
  }, [marketData, botSettings]);

  // ...
};
```

Hệ thống strategies này cung cấp một framework mạnh mẽ và linh hoạt để implement và quản lý các chiến lược trading bot khác nhau! 🚀
