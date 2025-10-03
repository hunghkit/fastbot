# Positions Container Implementation

## Tổng quan

Đã triển khai thành công container positions với layout giống như trong hình và tích hợp CCXT để fetch dữ liệu từ exchange.

## Các thành phần đã triển khai

### 1. CCXT Store Extensions

#### Types mới (`src/store/ccxt/index.ts`)

- `Position` interface: Định nghĩa cấu trúc dữ liệu position
- `Order` interface: Định nghĩa cấu trúc dữ liệu order
- `CurrencyDetail` interface: Định nghĩa cấu trúc dữ liệu currency detail
- Thêm `positions`, `positionsLoading`, `positionsError` vào `CCXTState`
- Thêm `orders`, `ordersLoading`, `ordersError` vào `CCXTState`
- Thêm `currencyDetail`, `currencyDetailLoading`, `currencyDetailError` vào `CCXTState`

#### Actions mới

- `fetchPositions`: Async thunk để fetch positions từ exchange
- `fetchOrders`: Async thunk để fetch orders từ exchange
- `fetchCurrencyDetail`: Async thunk để fetch currency detail từ exchange
- `clearPositions`: Action để clear positions data
- `clearOrders`: Action để clear orders data
- `clearCurrencyDetail`: Action để clear currency detail data

#### Selectors mới (`src/store/ccxt/selectors.ts`)

- `selectPositions`: Selector cho positions data
- `selectPositionsByExchange`: Selector cho positions theo exchange
- `selectPositionsLoading`: Selector cho loading state
- `selectPositionsError`: Selector cho error state
- `selectOrders`: Selector cho orders data
- `selectOrdersByExchange`: Selector cho orders theo exchange
- `selectOrdersLoading`: Selector cho loading state
- `selectOrdersError`: Selector cho error state
- `selectCurrencyDetail`: Selector cho currency detail data
- `selectCurrencyDetailByExchange`: Selector cho currency detail theo exchange
- `selectCurrencyDetailLoading`: Selector cho loading state
- `selectCurrencyDetailError`: Selector cho error state

#### Hooks mới (`src/store/ccxt/hooks.ts`)

- `useCCXTPositions`: Hook để quản lý positions data
- `useCCXTOrders`: Hook để quản lý orders data
- `useCCXTCurrencyDetail`: Hook để quản lý currency detail data

### 2. PositionsContainer Component

#### Tính năng chính

- **Tab Navigation**: Positions, Orders, Copy, Bots, Assets
- **Filter**: Show current checkbox
- **Actions**: Reload, Close all/Cancel all (tùy theo tab)
- **Position Display**: Hiển thị chi tiết từng position với:
  - Symbol và tags (Long/Short, Leverage, Margin Mode)
  - Unrealized PnL (USDT và VND)
  - ROE (Return on Equity)
  - Position size, Margin, MMR
  - Entry price, Mark price, Liquidation price
  - Action buttons: TP/SL, Reverse, Close
- **Order Display**: Hiển thị chi tiết từng order với:
  - Symbol và tags (Close short/long, Leverage, Margin Mode, TP/SL, USDT)
  - Trigger price với điều kiện ≥ hoặc ≤
  - Order quantity
  - Execute price (Market price)
  - Reduce-only setting
  - Trigger types
  - Timestamp
  - Action buttons: Modify, Cancel

#### Layout giống hình

- Header với BTCUSDT và dropdown
- Tab navigation với Positions(1) và Orders(19) highlighted
- Filter và action buttons (Close all/Cancel all tùy theo tab)
- Position card với đầy đủ thông tin như trong hình
- Order card với đầy đủ thông tin như trong hình
- Action buttons ở cuối mỗi position/order

### 3. CurrencyDetail Component

#### Tính năng chính

- **Symbol Selection**: Dropdown để chọn trading pair (BTCUSDT, ETHUSDT, etc.)
- **Price Display**: Hiển thị giá hiện tại với format số
- **Change Display**: Hiển thị thay đổi giá 24h với màu sắc (xanh/đỏ)
- **Funding Rate**: Hiển thị funding rate và countdown
- **Volume Stats**: Hiển thị volume, high, low 24h
- **Chart Integration**: Button để mở chart
- **Menu Options**: Button để mở menu settings/alerts

#### Layout giống hình

- Header với symbol dropdown và action buttons
- Symbol type (Perpetual)
- Price và change percentage
- Funding rate với countdown
- Volume và stats (High/Low 24h)

### 4. CurrencyDetailScreen

#### Tính năng chính

- **Full Screen Layout**: Màn hình riêng để hiển thị chi tiết currency
- **Header Navigation**: Back button, symbol dropdown, chart và menu buttons
- **Price Display**: Giá lớn với change percentage
- **Funding Rate**: Hiển thị funding rate và countdown
- **Statistics Grid**: Volume, High, Low, Change, Open Interest, Last Update
- **Market Information**: Thông tin chi tiết về market
- **Pull to Refresh**: Refresh data bằng cách kéo xuống
- **Symbol Selection**: Dropdown để chọn trading pair khác

#### Layout đầy đủ

- Header với navigation và action buttons
- Main content với price và funding rate
- Statistics grid với 6 metrics
- Market information section
- Dropdown cho symbol selection

### 5. Demo Version

Tạo `PositionsContainerDemo`, `CurrencyDetailDemo` và `CurrencyDetailScreenDemo` với mock data để test UI mà không cần API key thật:

- Mock positions data với BTCUSDT short position
- Mock orders data với 3 BTCUSDT orders như trong hình
- Mock currency detail data với BTCUSDT info như trong hình
- Đầy đủ tính năng tab switching và order management
- Đầy đủ tính năng currency detail display
- Navigation từ Dashboard đến CurrencyDetailScreen

## Cách sử dụng

### 1. Sử dụng với CCXT thật

```typescript
import PositionsContainer from './components/PositionsContainer';

// Trong DashboardScreen
<PositionsContainer refresh={referesh} />;
```

### 2. Sử dụng Demo version

```typescript
import PositionsContainerDemo from './components/PositionsContainerDemo';

// Trong DashboardScreen
<PositionsContainerDemo refresh={referesh} />;
```

### 3. Hook sử dụng

```typescript
import { useCCXTPositions, useCCXTOrders, useCCXTCurrencyDetail } from '../store/ccxt/hooks';

const MyComponent = () => {
  const { positions, loading, error, loadPositions } = useCCXTPositions();
  const { orders, loading: ordersLoading, error: ordersError, loadOrders } = useCCXTOrders();
  const { currencyDetail, loading: detailLoading, error: detailError, loadCurrencyDetail } = useCCXTCurrencyDetail();

  useEffect(() => {
    loadPositions(); // Fetch positions từ exchange
    loadOrders(); // Fetch orders từ exchange
    loadCurrencyDetail(); // Fetch currency detail từ exchange
  }, []);

  return (
    // Render positions, orders và currency detail
  );
};
```

### 4. Navigation sử dụng

```typescript
// Trong DashboardScreen
<CurrencyDetailDemo refresh={referesh} navigation={navigation} />;

// Navigation đến CurrencyDetailScreen
const handleDetailPress = () => {
  navigation.navigate('CurrencyDetailScreen', {symbol: 'BTCUSDT'});
};
```

## API Integration

### CCXT fetchPositions, fetchOrders và fetchCurrencyDetail

```typescript
// Trong useCCXTPositions hook
const loadPositions = useCallback(() => {
  dispatch(
    fetchPositions({
      exchangeKey: 'bitget',
      apiKey: 'your_api_key',
      secret: 'your_secret',
      password: 'your_password',
      options: {
        market: 'swap',
        defaultType: 'swap',
      },
    }) as any,
  );
}, [dispatch]);

// Trong useCCXTOrders hook
const loadOrders = useCallback(
  (symbol?: string) => {
    dispatch(
      fetchOrders({
        exchangeKey: 'bitget',
        symbol,
        apiKey: 'your_api_key',
        secret: 'your_secret',
        password: 'your_password',
        options: {
          market: 'swap',
          defaultType: 'swap',
        },
      }) as any,
    );
  },
  [dispatch],
);

// Trong useCCXTCurrencyDetail hook
const loadCurrencyDetail = useCallback(
  (symbol?: string) => {
    dispatch(
      fetchCurrencyDetail({
        exchangeKey: 'bitget',
        symbol,
        apiKey: 'your_api_key',
        secret: 'your_secret',
        password: 'your_password',
        options: {
          market: 'swap',
          defaultType: 'swap',
        },
      }) as any,
    );
  },
  [dispatch],
);
```

### Data Structures

#### Position Data Structure

```typescript
interface Position {
  id: string;
  symbol: string;
  side: 'long' | 'short';
  size: number;
  notional: number;
  marginMode: 'cross' | 'isolated';
  leverage: number;
  unrealizedPnl: number;
  unrealizedPnlPercentage: number;
  entryPrice: number;
  markPrice: number;
  liquidationPrice: number;
  margin: number;
  marginRatio: number;
  timestamp: number;
  contracts?: number;
  contractSize?: number;
  initialMargin?: number;
  maintenanceMargin?: number;
  info?: any;
}
```

#### Order Data Structure

```typescript
interface Order {
  id: string;
  symbol: string;
  type: 'market' | 'limit' | 'stop' | 'stop_limit';
  side: 'buy' | 'sell' | 'long' | 'short';
  amount: number;
  price?: number;
  triggerPrice?: number;
  executePrice?: string | number;
  status: 'open' | 'closed' | 'canceled' | 'expired' | 'rejected';
  filled: number;
  remaining: number;
  cost: number;
  average?: number;
  marginMode: 'cross' | 'isolated';
  leverage: number;
  reduceOnly: boolean;
  triggerType?: string;
  timestamp: number;
  datetime: string;
  info?: any;
}
```

#### Currency Detail Data Structure

```typescript
interface CurrencyDetail {
  symbol: string;
  type: 'perpetual' | 'futures' | 'spot';
  price: number;
  change24h: number;
  change24hPercentage: number;
  volume24h: number;
  fundingRate: number;
  fundingCountdown: string;
  high24h: number;
  low24h: number;
  openInterest?: number;
  timestamp: number;
  info?: any;
}
```

## Tính năng Management

### Position Management

#### 1. TP/SL (Take Profit/Stop Loss)

- Alert dialog để thiết lập TP/SL
- TODO: Implement actual TP/SL logic

#### 2. Reverse Position

- Alert dialog để đảo ngược position
- TODO: Implement actual reverse logic

#### 3. Close Position

- Alert dialog để đóng position
- TODO: Implement actual close logic

#### 4. Close All Positions

- Alert dialog để đóng tất cả positions
- TODO: Implement actual close all logic

### Order Management

#### 1. Modify Order

- Alert dialog để chỉnh sửa order
- TODO: Implement actual modify logic

#### 2. Cancel Order

- Alert dialog để hủy order
- TODO: Implement actual cancel logic

#### 3. Cancel All Orders

- Alert dialog để hủy tất cả orders
- TODO: Implement actual cancel all logic

## Styling và Theme

Sử dụng theme colors từ `COLORS` constant:

- `COLORS.success`: Màu xanh cho Long positions và PnL dương
- `COLORS.warning`: Màu đỏ cho Short positions và PnL âm
- `COLORS.buttonColor`: Màu chính cho buttons
- `COLORS.darkerColor`: Background cho position cards
- `COLORS.inputPlaceHolder`: Màu cho tags và text phụ

## Responsive Design

Sử dụng `scaleH` utility để scale theo screen size:

- Padding, margin, border radius
- Font sizes
- Component dimensions

## Error Handling

- Loading states với ActivityIndicator
- Error states với retry button
- Empty states với thông báo "Không có position nào"

## Future Enhancements

1. **Real API Integration**: Implement actual TP/SL, Reverse, Close functions
2. **Real-time Updates**: WebSocket integration cho real-time position updates
3. **Advanced Filtering**: Filter theo symbol, side, leverage
4. **Position History**: Lịch sử positions đã đóng
5. **Risk Management**: Cảnh báo khi margin ratio thấp
6. **Charts Integration**: Mini charts cho từng position

## Testing

Để test component:

1. Sử dụng `PositionsContainerDemo` với mock data
2. Kiểm tra UI/UX với các trạng thái khác nhau
3. Test các action buttons và dialogs
4. Test responsive design trên các screen sizes khác nhau
