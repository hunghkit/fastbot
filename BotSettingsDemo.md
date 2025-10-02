# Bot Settings Screen - Demo

## Tổng quan

Màn hình Bot Settings đã được tạo thành công với giao diện hiện đại, mobile-friendly và tuân thủ các yêu cầu thiết kế.

## Tính năng chính

### 🎨 Dark Theme Design

- **Background**: #1A1A1A (đen chủ đạo)
- **Card Background**: #2A2A2A (xám đậm)
- **Primary Color**: #00C2A8 (turquoise blue)
- **Accent Color**: #FFD54F (yellow)
- **Text Colors**: Trắng và xám nhạt

### 📱 Mobile-Friendly UI

- Large tap areas cho tất cả controls
- Rounded corners cho modern look
- Clear labels và descriptions
- Touch-optimized sliders và toggles

### 🎵 Accordion Sections

1. **Risk Management** 🛡️

   - Risk:Reward Ratio (numeric input)
   - Risk per Trade (slider %)
   - Max Drawdown (slider %)
   - Max Orders Per Day (stepper)
   - Trailing Stop toggle + Step Percent slider
   - Break-even toggle + Trigger R:R input

2. **Order Settings** 💰

   - Volume Mode dropdown (Fixed/% Balance)
   - Conditional inputs based on volume mode
   - Leverage numeric input
   - Order Type dropdown
   - Partial Take Profits card với multiple levels

3. **Strategy** 📈

   - Main Timeframe dropdown
   - EMA Settings (chip input)
   - RSI settings (Period, Overbought, Oversold)
   - ADX settings (Period, Threshold)
   - Filter toggles (Volume Breakout, Avoid Sideway, Multi-timeframe)
   - Trading Mode dropdown

4. **Trading Pairs** 💱

   - Max Concurrent Positions (stepper)
   - Whitelist pairs (add/remove với visual indicators)
   - Blacklist pairs (add/remove với visual indicators)

5. **Alerts & Monitoring** 🔔
   - Telegram Alerts toggle + conditional inputs
   - Discord Alerts toggle + conditional webhook input
   - Logging toggles (Save Trades, Save Backtest)
   - Auto Pause toggle + News Keywords chips

## Các Components Đặc biệt

### ChipInput

- Cho phép thêm/xóa các tags động
- Sử dụng cho EMA settings và News Keywords
- Visual feedback với màu sắc

### StepperInput

- Increment/decrement buttons
- Cho Max Orders Per Day và Max Concurrent Positions
- Disabled states khi đạt giới hạn

### PairsList

- Quản lý whitelist/blacklist pairs
- Visual distinction giữa whitelist (xanh) và blacklist (đỏ)
- Grid layout cho mobile optimization

### TakeProfitCard

- Dynamic levels với add/remove functionality
- Mỗi level có percent slider và R:R ratio input
- Empty state message

### SliderControl

- Custom styling với turquoise track
- Yellow thumb color
- Real-time value display

## Responsive Design

- Tất cả components scale theo screen size
- Optimized cho các device khác nhau
- Consistent spacing và typography

## Bottom Actions

- **Reset Defaults**: Gray secondary button
- **Save Settings**: Turquoise primary button
- Fixed positioning với border separator

## Cách sử dụng

```typescript
import BotSettingsScreen from './src/screens/BotSettings';

// Trong navigation hoặc App component
<BotSettingsScreen />;
```

## Dependencies đã thêm

- `@react-native-community/slider`: Cho slider controls
- Tất cả components khác sử dụng React Native built-in

## File Structure

```
src/
├── screens/
│   └── BotSettings/
│       ├── BotSettingsScreen.tsx
│       └── index.tsx
└── components/
    └── SettingsComponents/
        ├── ChipInput.tsx
        ├── StepperInput.tsx
        ├── PairsList.tsx
        └── TakeProfitCard.tsx
```

Màn hình đã được thiết kế hoàn toàn theo yêu cầu với tất cả các tính năng được mô tả!
