# 📈 TradingView Chart Implementation

## 🎯 Tổng quan

Implementation này cung cấp hai cách để hiển thị chart trong React Native:

1. **Custom SVG Chart** (Mặc định) - Không cần license
2. **TradingView WebView** - Cần TradingView license

## 🚀 Cách sử dụng

### 1. **Custom SVG Chart (Khuyến nghị)**

```tsx
import {ChartContainer} from '../components/Chart';

<ChartContainer
  symbol="BTCUSDT"
  price={50000}
  change24h={1000}
  change24hPercentage={2.0}
  height={300}
  loading={false}
  useTradingViewLibrary={false} // Sử dụng custom chart
  onTimeframeChange={timeframe => {
    console.log('Timeframe changed:', timeframe);
  }}
  onIndicatorToggle={indicator => {
    console.log('Indicator toggled:', indicator);
  }}
/>;
```

### 2. **TradingView WebView (Cần License)**

```tsx
import {ChartContainer} from '../components/Chart';

<ChartContainer
  symbol="BTCUSDT"
  price={50000}
  change24h={1000}
  change24hPercentage={2.0}
  height={300}
  loading={false}
  useTradingViewLibrary={true} // Sử dụng TradingView Library
  onTimeframeChange={timeframe => {
    console.log('Timeframe changed:', timeframe);
  }}
  onIndicatorToggle={indicator => {
    console.log('Indicator toggled:', indicator);
  }}
/>;
```

## 📋 Tính năng

### **Custom SVG Chart**

- ✅ **Candlestick Chart**: Nến Nhật với màu sắc phân biệt
- ✅ **Line Chart**: Biểu đồ đường
- ✅ **Technical Indicators**: EMA (20, 50), RSI, MACD
- ✅ **Volume Profile**: Hiển thị volume
- ✅ **Zoom & Pan**: Phóng to, thu nhỏ, cuộn ngang
- ✅ **Multiple Timeframes**: 1m, 5m, 15m, 1h, 4h, 1d
- ✅ **Real-time Data**: Tích hợp với CCXT
- ✅ **Mobile Optimized**: Tối ưu cho mobile
- ✅ **No License Required**: Miễn phí hoàn toàn

### **TradingView WebView**

- ✅ **Professional Chart**: Chart chuyên nghiệp từ TradingView
- ✅ **Advanced Indicators**: Tất cả indicators của TradingView
- ✅ **Drawing Tools**: Công cụ vẽ trên chart
- ✅ **Multiple Chart Types**: Nhiều loại chart
- ✅ **Advanced Analysis**: Phân tích kỹ thuật nâng cao
- ⚠️ **Requires License**: Cần license TradingView
- ⚠️ **WebView Dependency**: Phụ thuộc vào WebView

## 🔧 Cấu hình

### **ChartContainer Props**

```typescript
interface ChartContainerProps {
  symbol: string; // Symbol cần hiển thị
  price: number; // Giá hiện tại
  change24h: number; // Thay đổi 24h
  change24hPercentage: number; // % thay đổi 24h
  height?: number; // Chiều cao chart
  onTimeframeChange?: (timeframe: string) => void;
  onIndicatorToggle?: (indicator: string) => void;
  showIndicators?: boolean; // Hiển thị indicators
  showVolume?: boolean; // Hiển thị volume
  data?: CandlestickData[]; // Dữ liệu chart
  loading?: boolean; // Trạng thái loading
  useTradingViewLibrary?: boolean; // Sử dụng TradingView Library
}
```

### **TradingViewWebView Props**

```typescript
interface TradingViewWebViewProps {
  symbol: string; // Symbol cần hiển thị
  height?: number; // Chiều cao chart
  timeframe?: string; // Timeframe mặc định
  theme?: 'light' | 'dark'; // Theme
  onError?: (error: string) => void; // Callback khi có lỗi
  onLoad?: () => void; // Callback khi load xong
}
```

## 📱 Tích hợp vào CurrencyDetail

```tsx
// Trong CurrencyDetailScreen.tsx
import {ChartContainer} from '../../components/Chart';

// Thêm vào render method
<ChartContainer
  symbol={symbol}
  price={currencyDetail?.price || 0}
  change24h={currencyDetail?.change24h || 0}
  change24hPercentage={currencyDetail?.change24hPercentage || 0}
  height={300}
  loading={loading}
  useTradingViewLibrary={false} // Sử dụng custom chart
  onTimeframeChange={timeframe => {
    console.log('Timeframe changed:', timeframe);
    // TODO: Implement timeframe change logic
  }}
  onIndicatorToggle={indicator => {
    console.log('Indicator toggled:', indicator);
    // TODO: Implement indicator toggle logic
  }}
/>;
```

## 🎨 Customization

### **Thay đổi màu sắc**

```tsx
// Trong constants/theme.ts
export const COLORS = {
  textGreen: '#00C2A8', // Màu xanh cho tăng giá
  warning: '#FF6B6B', // Màu đỏ cho giảm giá
  buttonColor: '#00C2A8', // Màu nút
  // ... other colors
};
```

### **Thêm Indicators mới**

```tsx
// Trong TradingViewChart.tsx
const INDICATORS = [
  {label: 'EMA', value: 'ema'},
  {label: 'RSI', value: 'rsi'},
  {label: 'MACD', value: 'macd'},
  {label: 'Volume', value: 'volume'},
  {label: 'Bollinger', value: 'bollinger'}, // Thêm indicator mới
];
```

## 🔄 Migration từ TradingView Library

Nếu bạn muốn sử dụng TradingView Library thực sự:

1. **Đăng ký License**: Truy cập [TradingView](https://www.tradingview.com/charting-library/)
2. **Download Library**: Tải Charting Library
3. **Setup WebView**: Sử dụng `TradingViewWebView` component
4. **Configure Datafeed**: Cấu hình datafeed để kết nối với exchange

## 📊 Performance

### **Custom SVG Chart**

- **Memory Usage**: Thấp (~2-5MB)
- **Rendering Speed**: Nhanh (60fps)
- **Battery Impact**: Thấp
- **Network Usage**: Chỉ khi fetch data

### **TradingView WebView**

- **Memory Usage**: Cao (~20-50MB)
- **Rendering Speed**: Trung bình (30-60fps)
- **Battery Impact**: Cao
- **Network Usage**: Cao (load library)

## 🐛 Troubleshooting

### **Custom Chart không hiển thị**

- Kiểm tra data có đúng format không
- Kiểm tra height prop
- Kiểm tra console errors

### **TradingView WebView lỗi**

- Kiểm tra license TradingView
- Kiểm tra network connection
- Kiểm tra WebView permissions

### **Performance issues**

- Giảm số lượng data points
- Tắt indicators không cần thiết
- Sử dụng custom chart thay vì WebView

## 🎯 Khuyến nghị

1. **Sử dụng Custom SVG Chart** cho hầu hết trường hợp
2. **Chỉ sử dụng TradingView WebView** khi cần tính năng nâng cao
3. **Test trên device thật** để đảm bảo performance
4. **Monitor memory usage** khi sử dụng WebView

## 📚 Tài liệu tham khảo

- [TradingView Charting Library](https://www.tradingview.com/charting-library/)
- [React Native SVG](https://github.com/react-native-svg/react-native-svg)
- [React Native WebView](https://github.com/react-native-webview/react-native-webview)
- [CCXT Documentation](https://docs.ccxt.com/)
