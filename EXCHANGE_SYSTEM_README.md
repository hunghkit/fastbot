# Exchange Connection System

## Tổng quan

Hệ thống quản lý kết nối Exchange đã được cải tiến để hỗ trợ kết nối nhiều exchange với các API key khác nhau. Hệ thống sử dụng Redux để quản lý state và CCXT để kết nối với các sàn giao dịch.

## Tính năng chính

### 1. Kết nối nhiều Exchange

- Hỗ trợ kết nối đồng thời nhiều exchange
- Mỗi exchange có thể có API key riêng biệt
- Quản lý trạng thái kết nối độc lập cho từng exchange

### 2. Quản lý Exchange nâng cao

- **Nickname**: Đặt tên tùy chỉnh cho từng exchange
- **Description**: Thêm mô tả cho exchange
- **Default Exchange**: Đặt exchange mặc định
- **Statistics**: Theo dõi số lượng giao dịch và volume

### 3. Màn hình Exchange Connected

- Hiển thị tổng quan tất cả exchange đã kết nối
- Quản lý và chỉnh sửa thông tin exchange
- Kết nối lại exchange bị lỗi
- Ngắt kết nối exchange

## Cấu trúc Files

### Redux Store

- `src/store/exchange/index.ts` - Redux slice chính
- `src/store/exchange/selectors.ts` - Selectors cho state

### Components

- `src/screens/ExchangeConnected/ExchangeConnectedScreen.tsx` - Màn hình chính
- `src/components/ExchangeList/ExchangeList.tsx` - Component danh sách exchange
- `src/components/ExchangeStatus/ExchangeStatus.tsx` - Component trạng thái exchange
- `src/components/ModalConnect/ModalConnect.tsx` - Modal kết nối exchange

### Hooks

- `src/hooks/useExchangeConnection.ts` - Hook quản lý exchange connections

## Cách sử dụng

### 1. Kết nối Exchange mới

```typescript
const {connectExchange} = useExchangeConnection();

await connectExchange({
  exchangeKey: 'Binance',
  apiKey: 'your-api-key',
  apiSecretKey: 'your-secret-key',
  password: 'your-password',
  nickname: 'Binance Main', // Tùy chọn
  description: 'Exchange chính của tôi', // Tùy chọn
  isDefault: false, // Tùy chọn
});
```

### 2. Quản lý Exchange

```typescript
const {
  exchanges,
  selectedExchange,
  stats,
  setDefaultExchange,
  updateStats,
  disconnectExchange,
} = useExchangeConnection();

// Đặt exchange mặc định
setDefaultExchange('exchange-id');

// Cập nhật thống kê
updateStats('exchange-id', 5, 1000); // 5 trades, 1000 volume

// Ngắt kết nối
disconnectExchange('exchange-id');
```

### 3. Sử dụng Selectors

```typescript
import {useSelector} from 'react-redux';
import {
  selectExchanges,
  selectActiveExchanges,
  selectDefaultExchange,
  selectExchangeStats,
} from '../store/exchange/selectors';

const exchanges = useSelector(selectExchanges);
const activeExchanges = useSelector(selectActiveExchanges);
const defaultExchange = useSelector(selectDefaultExchange);
const stats = useSelector(selectExchangeStats);
```

## Exchange Types

### ExchangeConnection

```typescript
type ExchangeConnection = {
  id: string;
  exchangeKey: string;
  exchangeName: string;
  apiKey: string;
  apiSecretKey: string;
  password: string;
  isActive: boolean;
  connectedAt: string;
  lastValidation?: any;
  isValidating?: boolean;
  validationError?: string | null;
  nickname?: string;
  description?: string;
  lastUsedAt?: string;
  totalTrades?: number;
  totalVolume?: number;
  isDefault?: boolean;
};
```

## Supported Exchanges

Hệ thống hỗ trợ các exchange sau:

- Bitget
- Bing X
- Binance
- Bybit
- Bittrex
- Huobi
- Kucoin
- Kraken
- OKX

## Navigation

Để thêm màn hình Exchange Connected vào navigation:

```typescript
// Trong navigation stack
<Stack.Screen name="ExchangeConnected" component={ExchangeConnectedScreen} />
```

## Tính năng nâng cao

### 1. Auto Reconnect

- Tự động kết nối lại exchange bị lỗi
- Có thể bật/tắt trong settings

### 2. Statistics Tracking

- Theo dõi số lượng giao dịch
- Theo dõi volume giao dịch
- Hiển thị exchange được sử dụng nhiều nhất

### 3. Performance Monitoring

- Top exchanges theo volume
- Top exchanges theo số lượng giao dịch
- Recently used exchanges

## Lưu ý quan trọng

1. **Bảo mật**: API keys được lưu trữ an toàn trong Redux store với persistence
2. **Rate Limiting**: Sử dụng CCXT với rate limiting để tránh bị block
3. **Error Handling**: Xử lý lỗi kết nối và validation
4. **State Management**: Sử dụng Redux Toolkit với Immer để quản lý state

## Troubleshooting

### Exchange không kết nối được

1. Kiểm tra API key và secret key
2. Kiểm tra password (nếu cần)
3. Kiểm tra network connection
4. Kiểm tra exchange có hỗ trợ không

### Performance Issues

1. Giảm số lượng exchange đồng thời
2. Tăng interval giữa các request
3. Kiểm tra rate limiting

## Future Enhancements

- [ ] WebSocket connections
- [ ] Real-time balance updates
- [ ] Advanced trading features
- [ ] Portfolio management
- [ ] Risk management tools
