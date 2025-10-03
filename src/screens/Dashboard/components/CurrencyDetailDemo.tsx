import {View, TouchableOpacity, ActivityIndicator, Alert} from 'react-native';
import React, {useState, useEffect} from 'react';
import Text from '../../../components/Text/Text';
import {COLORS} from '../../../constants/theme';
import {scaleH} from '../../../utils/dimensions';
import {CurrencyDetail as CurrencyDetailType} from '../../../store/ccxt/index';

type CurrencyDetailProps = {
  symbol?: string;
  refresh?: boolean;
  navigation?: any;
};

// Mock data for demo
const mockCurrencyDetail: CurrencyDetailType = {
  symbol: 'BTCUSDT',
  type: 'perpetual',
  price: 120275.8,
  change24h: 1250.5,
  change24hPercentage: 1.05,
  volume24h: 28500000000,
  fundingRate: 0.0001,
  fundingCountdown: '03:35:17',
  high24h: 121500.0,
  low24h: 118900.0,
  openInterest: 1500000000,
  timestamp: Date.now(),
};

const CurrencyDetailDemo: React.FC<CurrencyDetailProps> = ({
  symbol = 'BTCUSDT',
  refresh,
  navigation,
}) => {
  const [currencyDetail, setCurrencyDetail] =
    useState<CurrencyDetailType | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState<boolean>(false);

  const loadCurrencyDetail = () => {
    setLoading(true);
    setError(null);

    // Simulate API call
    setTimeout(() => {
      setCurrencyDetail({
        ...mockCurrencyDetail,
        symbol,
        timestamp: Date.now(),
      });
      setLoading(false);
    }, 1000);
  };

  useEffect(() => {
    loadCurrencyDetail();
  }, [symbol]);

  useEffect(() => {
    if (refresh) {
      loadCurrencyDetail();
    }
  }, [refresh]);

  const formatNumber = (num: number, decimals: number = 2) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(num);
  };

  const formatPercentage = (num: number) => {
    return `${num >= 0 ? '+' : ''}${num.toFixed(2)}%`;
  };

  const formatVolume = (num: number) => {
    if (num >= 1000000000) {
      return `${(num / 1000000000).toFixed(2)}B`;
    } else if (num >= 1000000) {
      return `${(num / 1000000).toFixed(2)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(2)}K`;
    }
    return formatNumber(num);
  };

  const getChangeColor = (change: number) => {
    return change >= 0 ? COLORS.success : COLORS.warning;
  };

  const handleSymbolSelect = (newSymbol: string) => {
    setShowDropdown(false);
    setCurrencyDetail({
      ...mockCurrencyDetail,
      symbol: newSymbol,
      timestamp: Date.now(),
    });
  };

  const handleDetailPress = () => {
    if (navigation) {
      navigation.navigate('CurrencyDetailScreen', {symbol});
    }
  };

  const handleChartPress = () => {
    Alert.alert('Chart', `Mở chart cho ${symbol}`, [{text: 'OK'}]);
  };

  const handleMenuPress = () => {
    Alert.alert('Menu', 'Menu options', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Settings'},
      {text: 'Alerts'},
    ]);
  };

  if (loading) {
    return (
      <View
        style={{
          backgroundColor: COLORS.darkerColor,
          borderRadius: 12 * scaleH,
          padding: 16 * scaleH,
          marginBottom: 16 * scaleH,
          alignItems: 'center',
        }}>
        <ActivityIndicator size="large" color={COLORS.buttonColor} />
        <Text
          color={COLORS.textDescription}
          size={14}
          font="medium"
          marginTop={8 * scaleH}>
          Đang tải thông tin...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View
        style={{
          backgroundColor: COLORS.darkerColor,
          borderRadius: 12 * scaleH,
          padding: 16 * scaleH,
          marginBottom: 16 * scaleH,
          alignItems: 'center',
        }}>
        <Text color={COLORS.warning} size={16} font="medium">
          Lỗi: {error}
        </Text>
        <TouchableOpacity
          onPress={() => loadCurrencyDetail()}
          style={{
            marginTop: 12 * scaleH,
            backgroundColor: COLORS.buttonColor,
            paddingHorizontal: 16 * scaleH,
            paddingVertical: 8 * scaleH,
            borderRadius: 6 * scaleH,
          }}>
          <Text font="medium" size={14} color="white">
            Thử lại
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!currencyDetail) {
    return (
      <View
        style={{
          backgroundColor: COLORS.darkerColor,
          borderRadius: 12 * scaleH,
          padding: 16 * scaleH,
          marginBottom: 16 * scaleH,
          alignItems: 'center',
        }}>
        <Text color={COLORS.textDescription} size={16} font="medium">
          Không có dữ liệu
        </Text>
      </View>
    );
  }

  return (
    <TouchableOpacity
      onPress={handleDetailPress}
      style={{
        backgroundColor: COLORS.darkerColor,
        borderRadius: 12 * scaleH,
        padding: 16 * scaleH,
        marginBottom: 16 * scaleH,
      }}>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12 * scaleH,
        }}>
        <TouchableOpacity
          onPress={() => setShowDropdown(!showDropdown)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: COLORS.inputPlaceHolder,
            paddingHorizontal: 12 * scaleH,
            paddingVertical: 8 * scaleH,
            borderRadius: 6 * scaleH,
          }}>
          <Text font="bold" size={16} color="white">
            {currencyDetail.symbol}
          </Text>
          <Text
            color={COLORS.textDescription}
            size={14}
            marginLeft={4 * scaleH}>
            ▼
          </Text>
        </TouchableOpacity>

        <View
          style={{flexDirection: 'row', alignItems: 'center', gap: 8 * scaleH}}>
          <TouchableOpacity onPress={handleChartPress}>
            <View
              style={{
                backgroundColor: COLORS.inputPlaceHolder,
                paddingHorizontal: 8 * scaleH,
                paddingVertical: 6 * scaleH,
                borderRadius: 4 * scaleH,
              }}>
              <Text color="white" size={12}>
                📊
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleMenuPress}>
            <View
              style={{
                backgroundColor: COLORS.inputPlaceHolder,
                paddingHorizontal: 8 * scaleH,
                paddingVertical: 6 * scaleH,
                borderRadius: 4 * scaleH,
              }}>
              <Text color="white" size={12}>
                ⋯
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Symbol Type */}
      <View style={{marginBottom: 8 * scaleH}}>
        <Text font="medium" size={14} color={COLORS.textDescription}>
          {currencyDetail.type.charAt(0).toUpperCase() +
            currencyDetail.type.slice(1)}
        </Text>
      </View>

      {/* Price and Change */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12 * scaleH,
        }}>
        <View>
          <Text font="bold" size={24} color="white">
            {formatNumber(currencyDetail.price)}
          </Text>
          <Text
            font="medium"
            size={16}
            color={getChangeColor(currencyDetail.change24hPercentage)}>
            {formatPercentage(currencyDetail.change24hPercentage)}
          </Text>
        </View>

        <View style={{alignItems: 'flex-end'}}>
          <Text font="medium" size={14} color={COLORS.textDescription}>
            Funding rate
          </Text>
          <Text font="bold" size={16} color="white">
            {formatPercentage(currencyDetail.fundingRate * 100)}
          </Text>
          <Text font="medium" size={12} color={COLORS.textDescription}>
            / {currencyDetail.fundingCountdown}
          </Text>
        </View>
      </View>

      {/* Volume and Stats */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
        <View>
          <Text font="medium" size={12} color={COLORS.textDescription}>
            24h Volume
          </Text>
          <Text font="bold" size={14} color="white">
            {formatVolume(currencyDetail.volume24h)}
          </Text>
        </View>

        <View style={{alignItems: 'center'}}>
          <Text font="medium" size={12} color={COLORS.textDescription}>
            24h High
          </Text>
          <Text font="bold" size={14} color="white">
            {formatNumber(currencyDetail.high24h)}
          </Text>
        </View>

        <View style={{alignItems: 'flex-end'}}>
          <Text font="medium" size={12} color={COLORS.textDescription}>
            24h Low
          </Text>
          <Text font="bold" size={14} color="white">
            {formatNumber(currencyDetail.low24h)}
          </Text>
        </View>
      </View>

      {/* Dropdown */}
      {showDropdown && (
        <View
          style={{
            position: 'absolute',
            top: 50 * scaleH,
            left: 16 * scaleH,
            right: 16 * scaleH,
            backgroundColor: COLORS.inputPlaceHolder,
            borderRadius: 8 * scaleH,
            padding: 8 * scaleH,
            zIndex: 1000,
          }}>
          {['BTCUSDT', 'ETHUSDT', 'ADAUSDT', 'SOLUSDT'].map(sym => (
            <TouchableOpacity
              key={sym}
              onPress={() => handleSymbolSelect(sym)}
              style={{
                paddingVertical: 8 * scaleH,
                paddingHorizontal: 12 * scaleH,
                borderRadius: 4 * scaleH,
                backgroundColor:
                  sym === symbol ? COLORS.buttonColor : 'transparent',
              }}>
              <Text
                font="medium"
                size={14}
                color={sym === symbol ? 'white' : COLORS.textDescription}>
                {sym}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </TouchableOpacity>
  );
};

export default React.memo(CurrencyDetailDemo);
