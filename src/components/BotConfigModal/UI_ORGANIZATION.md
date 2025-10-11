# BotConfigModal UI Organization by Strategy

## 📊 Tổng quan UI theo chiến lược

BotConfigModal đã được cập nhật để hiển thị các chỉ báo và thông số phù hợp với từng chiến lược trading.

## 🎯 Cấu trúc UI theo chiến lược

### 1. **Thông tin chung (Hiển thị cho tất cả chiến lược)**

- ✅ **Chiến lược Trading**: RadioButton để chọn chiến lược
- ✅ **Thông tin chiến lược**: Hiển thị thông tin chi tiết về chiến lược được chọn
- ✅ **Timeframe chính**: Chọn khung thời gian phù hợp
- ✅ **EMA Settings**: Cấu hình chu kỳ EMA
- ✅ **RSI Settings**: RSI Period, Overbought, Oversold
- ✅ **Volume Breakout**: Switch control với mô tả phù hợp

### 2. **ADX Settings (Chỉ hiển thị cho Trend & Swing)**

```typescript
{
  (localSettings.strategyType === 'Trend' ||
    localSettings.strategyType === 'Swing') && (
    <>
      <ADX Period />
      <ADX Threshold />
    </>
  );
}
```

**Lý do**: Chỉ Trend Following và Swing Trading sử dụng ADX để xác định xu hướng mạnh.

### 3. **Supply & Demand Settings (Chỉ hiển thị cho Trend & Swing)**

```typescript
{
  (localSettings.strategyType === 'Trend' ||
    localSettings.strategyType === 'Swing') && (
    <>
      <Supply Levels />
      <Demand Levels />
      <Supply Strength />
      <Demand Strength />
    </>
  );
}
```

**Lý do**: Supply/Demand analysis phù hợp với Trend và Swing trading để xác định các mức quan trọng.

### 4. **DCA Strategy Settings (Chỉ hiển thị khi chọn DCA)**

```typescript
{
  localSettings.strategyType === 'DCA' && (
    <>
      <DCA Levels />
      <DCA Step Percent />
      <DCA Max Levels />
    </>
  );
}
```

**Lý do**: Các thông số riêng biệt cho chiến lược DCA.

### 5. **Grid Strategy Settings (Chỉ hiển thị khi chọn Grid)**

```typescript
{
  localSettings.strategyType === 'Grid' && (
    <>
      <Grid Spacing />
      <Grid Levels />
      <Grid Rebalance Percent />
    </>
  );
}
```

**Lý do**: Các thông số riêng biệt cho chiến lược Grid Trading.

### 6. **Advanced Settings (Phân biệt theo chiến lược)**

#### **Volume Breakout** (Hiển thị cho tất cả)

- **Scalping**: "Quan trọng cho Scalping - phát hiện volume spike"
- **Swing**: "Xác nhận tín hiệu Swing với volume cao"
- **Khác**: "Sử dụng volume breakout để xác nhận tín hiệu"

#### **Avoid Sideway** (Chỉ hiển thị cho Trend & Swing)

```typescript
{
  (localSettings.strategyType === 'Trend' ||
    localSettings.strategyType === 'Swing') && <Avoid Sideway />;
}
```

**Lý do**: DCA và Grid có thể hoạt động tốt trong thị trường sideway.

#### **Multi Timeframe** (Chỉ hiển thị cho Trend & Swing)

```typescript
{
  (localSettings.strategyType === 'Trend' ||
    localSettings.strategyType === 'Swing') && <Multi Timeframe />;
}
```

**Lý do**: Trend và Swing cần xác nhận trên nhiều timeframe.

## 📋 Bảng tóm tắt chỉ báo theo chiến lược

| Chỉ báo             | Trend | DCA | Grid | Scalping | Swing |
| ------------------- | ----- | --- | ---- | -------- | ----- |
| **EMA Settings**    | ✅    | ✅  | ✅   | ✅       | ✅    |
| **RSI Settings**    | ✅    | ✅  | ✅   | ✅       | ✅    |
| **ADX Settings**    | ✅    | ❌  | ❌   | ❌       | ✅    |
| **Supply/Demand**   | ✅    | ❌  | ❌   | ❌       | ✅    |
| **DCA Settings**    | ❌    | ✅  | ❌   | ❌       | ❌    |
| **Grid Settings**   | ❌    | ❌  | ✅   | ❌       | ❌    |
| **Volume Breakout** | ✅    | ✅  | ✅   | ✅       | ✅    |
| **Avoid Sideway**   | ✅    | ❌  | ❌   | ❌       | ✅    |
| **Multi Timeframe** | ✅    | ❌  | ❌   | ❌       | ✅    |

## 🎨 UI Features

### **Strategy Information Panel**

Hiển thị thông tin chi tiết về chiến lược được chọn:

- 📈 **Trend Following**: Chỉ báo EMA, RSI, ADX | Timeframe 1h-1d
- 💰 **DCA**: Chỉ báo EMA, RSI | Timeframe 1h-1d
- 🔲 **Grid Trading**: Chỉ báo EMA, RSI | Timeframe 15m-4h
- ⚡ **Scalping**: Chỉ báo EMA, RSI | Timeframe 15m-30m
- 🌊 **Swing Trading**: Chỉ báo EMA, RSI, ADX | Timeframe 4h-1d

### **Dynamic Descriptions**

Mô tả các tùy chọn thay đổi theo chiến lược:

- Volume Breakout có mô tả khác nhau cho từng chiến lược
- Các chỉ báo có ghi chú về chiến lược sử dụng

### **Conditional Rendering**

- Chỉ hiển thị các thông số phù hợp với chiến lược được chọn
- Giảm clutter UI và tập trung vào thông số quan trọng
- Cải thiện UX bằng cách chỉ hiển thị những gì cần thiết

## 🔧 Implementation Details

### **Conditional Logic**

```typescript
// ADX chỉ cho Trend và Swing
{
  (localSettings.strategyType === 'Trend' ||
    localSettings.strategyType === 'Swing') && <ADXSettings />;
}

// DCA settings chỉ cho DCA
{
  localSettings.strategyType === 'DCA' && <DCASettings />;
}

// Grid settings chỉ cho Grid
{
  localSettings.strategyType === 'Grid' && <GridSettings />;
}
```

### **Dynamic Descriptions**

```typescript
description={
  localSettings.strategyType === 'Scalping'
    ? "Quan trọng cho Scalping - phát hiện volume spike"
    : localSettings.strategyType === 'Swing'
    ? "Xác nhận tín hiệu Swing với volume cao"
    : "Sử dụng volume breakout để xác nhận tín hiệu"
}
```

## ✅ Kết quả

1. **UI Cleaner**: Chỉ hiển thị thông số phù hợp với chiến lược
2. **Better UX**: Người dùng không bị overwhelm bởi quá nhiều tùy chọn
3. **Contextual Help**: Mô tả phù hợp với từng chiến lược
4. **Strategy Awareness**: Hiển thị thông tin chi tiết về chiến lược
5. **Consistent Logic**: Logic hiển thị nhất quán với logic chiến lược

BotConfigModal giờ đây cung cấp trải nghiệm cấu hình tối ưu cho từng chiến lược trading! 🚀
