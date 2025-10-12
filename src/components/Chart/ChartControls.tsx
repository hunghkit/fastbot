import React, {useState} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
} from 'react-native';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import Text from '../Text/Text';
import {Icon} from '../Icon';

export interface ChartControlsProps {
  selectedTimeframe: string;
  activeIndicators: string[];
  chartType: 'candlestick' | 'line';
  onTimeframeChange: (timeframe: string) => void;
  onIndicatorToggle: (indicator: string) => void;
  onChartTypeChange: (type: 'candlestick' | 'line') => void;
  onResetIndicators: () => void;
  onShowAllIndicators: () => void;
  onHideAllIndicators: () => void;
}

const TIMEFRAMES = [
  {label: '1m', value: '1m', description: '1 Minute'},
  {label: '5m', value: '5m', description: '5 Minutes'},
  {label: '15m', value: '15m', description: '15 Minutes'},
  {label: '1h', value: '1h', description: '1 Hour'},
  {label: '4h', value: '4h', description: '4 Hours'},
  {label: '1d', value: '1d', description: '1 Day'},
  {label: '1w', value: '1w', description: '1 Week'},
];

const INDICATORS = [
  {label: 'EMA', value: 'ema', description: 'Exponential Moving Average'},
  {label: 'SMA', value: 'sma', description: 'Simple Moving Average'},
  {label: 'RSI', value: 'rsi', description: 'Relative Strength Index'},
  {
    label: 'MACD',
    value: 'macd',
    description: 'Moving Average Convergence Divergence',
  },
  {label: 'Bollinger', value: 'bollinger', description: 'Bollinger Bands'},
  {label: 'Volume', value: 'volume', description: 'Volume Profile'},
  {
    label: 'Stochastic',
    value: 'stochastic',
    description: 'Stochastic Oscillator',
  },
  {label: 'Williams %R', value: 'williams', description: 'Williams %R'},
];

const ChartControls: React.FC<ChartControlsProps> = ({
  selectedTimeframe,
  activeIndicators,
  chartType,
  onTimeframeChange,
  onIndicatorToggle,
  onChartTypeChange,
  onResetIndicators,
  onShowAllIndicators,
  onHideAllIndicators,
}) => {
  const [showTimeframeModal, setShowTimeframeModal] = useState(false);
  const [showIndicatorsModal, setShowIndicatorsModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const handleTimeframeSelect = (timeframe: string) => {
    onTimeframeChange(timeframe);
    setShowTimeframeModal(false);
  };

  const handleIndicatorSelect = (indicator: string) => {
    onIndicatorToggle(indicator);
  };

  const handleChartSettings = () => {
    Alert.alert('Chart Settings', 'Chọn hành động', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Reset Indicators', onPress: onResetIndicators},
      {text: 'Show All Indicators', onPress: onShowAllIndicators},
      {text: 'Hide All Indicators', onPress: onHideAllIndicators},
      {text: 'Advanced Settings', onPress: () => setShowSettingsModal(true)},
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Timeframe Selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.timeframeContainer}>
        {TIMEFRAMES.map(timeframe => (
          <TouchableOpacity
            key={timeframe.value}
            onPress={() => handleTimeframeSelect(timeframe.value)}
            style={[
              styles.timeframeButton,
              selectedTimeframe === timeframe.value &&
                styles.timeframeButtonActive,
            ]}>
            <Text
              font="medium"
              size={12}
              color={
                selectedTimeframe === timeframe.value
                  ? 'white'
                  : COLORS.textDescription
              }>
              {timeframe.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Chart Controls */}
      <View style={styles.controlsRow}>
        {/* Chart Type Toggle */}
        <View style={styles.chartTypeContainer}>
          <TouchableOpacity
            onPress={() => onChartTypeChange('candlestick')}
            style={[
              styles.chartTypeButton,
              chartType === 'candlestick' && styles.chartTypeButtonActive,
            ]}>
            <Icon
              name="bar-chart-3"
              size={14}
              color={
                chartType === 'candlestick' ? 'white' : COLORS.textDescription
              }
            />
            <Text
              font="medium"
              size={10}
              color={
                chartType === 'candlestick' ? 'white' : COLORS.textDescription
              }
              marginLeft={4 * scaleW}>
              Candles
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onChartTypeChange('line')}
            style={[
              styles.chartTypeButton,
              chartType === 'line' && styles.chartTypeButtonActive,
            ]}>
            <Icon
              name="trending-up"
              size={14}
              color={chartType === 'line' ? 'white' : COLORS.textDescription}
            />
            <Text
              font="medium"
              size={10}
              color={chartType === 'line' ? 'white' : COLORS.textDescription}
              marginLeft={4 * scaleW}>
              Line
            </Text>
          </TouchableOpacity>
        </View>

        {/* Indicators */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.indicatorsContainer}>
          {INDICATORS.slice(0, 4).map(indicator => (
            <TouchableOpacity
              key={indicator.value}
              onPress={() => handleIndicatorSelect(indicator.value)}
              style={[
                styles.indicatorButton,
                activeIndicators.includes(indicator.value) &&
                  styles.indicatorButtonActive,
              ]}>
              <Text
                font="medium"
                size={10}
                color={
                  activeIndicators.includes(indicator.value)
                    ? 'white'
                    : COLORS.textDescription
                }>
                {indicator.label}
              </Text>
            </TouchableOpacity>
          ))}

          <TouchableOpacity
            onPress={() => setShowIndicatorsModal(true)}
            style={styles.moreButton}>
            <Text font="medium" size={10} color={COLORS.textDescription}>
              More
            </Text>
            <Icon
              name="chevron-right"
              size={12}
              color={COLORS.textDescription}
            />
          </TouchableOpacity>
        </ScrollView>

        {/* Settings */}
        <TouchableOpacity
          onPress={handleChartSettings}
          style={styles.settingsButton}>
          <Icon name="settings" size={16} color={COLORS.textDescription} />
        </TouchableOpacity>
      </View>

      {/* Timeframe Modal */}
      <Modal
        visible={showTimeframeModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTimeframeModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text font="bold" size={18} color="white">
                Select Timeframe
              </Text>
              <TouchableOpacity onPress={() => setShowTimeframeModal(false)}>
                <Icon name="x" size={20} color={COLORS.textDescription} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {TIMEFRAMES.map(timeframe => (
                <TouchableOpacity
                  key={timeframe.value}
                  onPress={() => handleTimeframeSelect(timeframe.value)}
                  style={[
                    styles.modalItem,
                    selectedTimeframe === timeframe.value &&
                      styles.modalItemActive,
                  ]}>
                  <Text
                    font="medium"
                    size={16}
                    color={
                      selectedTimeframe === timeframe.value
                        ? 'white'
                        : COLORS.textDescription
                    }>
                    {timeframe.label}
                  </Text>
                  <Text font="regular" size={12} color={COLORS.textDescription}>
                    {timeframe.description}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Indicators Modal */}
      <Modal
        visible={showIndicatorsModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowIndicatorsModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text font="bold" size={18} color="white">
                Technical Indicators
              </Text>
              <TouchableOpacity onPress={() => setShowIndicatorsModal(false)}>
                <Icon name="x" size={20} color={COLORS.textDescription} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {INDICATORS.map(indicator => (
                <TouchableOpacity
                  key={indicator.value}
                  onPress={() => handleIndicatorSelect(indicator.value)}
                  style={[
                    styles.modalItem,
                    activeIndicators.includes(indicator.value) &&
                      styles.modalItemActive,
                  ]}>
                  <View style={styles.modalItemContent}>
                    <Text
                      font="medium"
                      size={16}
                      color={
                        activeIndicators.includes(indicator.value)
                          ? 'white'
                          : COLORS.textDescription
                      }>
                      {indicator.label}
                    </Text>
                    <Text
                      font="regular"
                      size={12}
                      color={COLORS.textDescription}>
                      {indicator.description}
                    </Text>
                  </View>
                  {activeIndicators.includes(indicator.value) && (
                    <Icon name="check" size={16} color={COLORS.textGreen} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    marginHorizontal: 16 * scaleW,
    marginVertical: 8 * scaleH,
    overflow: 'hidden',
  },
  timeframeContainer: {
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 12 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputPlaceHolder,
  },
  timeframeButton: {
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 8 * scaleH,
    borderRadius: 6 * scaleH,
    marginRight: 8 * scaleW,
    backgroundColor: COLORS.darkColor,
  },
  timeframeButtonActive: {
    backgroundColor: COLORS.buttonColor,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 12 * scaleH,
    gap: 12 * scaleW,
  },
  chartTypeContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.darkColor,
    borderRadius: 6 * scaleH,
    padding: 2 * scaleH,
  },
  chartTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8 * scaleW,
    paddingVertical: 6 * scaleH,
    borderRadius: 4 * scaleH,
  },
  chartTypeButtonActive: {
    backgroundColor: COLORS.buttonColor,
  },
  indicatorsContainer: {
    flex: 1,
  },
  indicatorButton: {
    paddingHorizontal: 10 * scaleW,
    paddingVertical: 6 * scaleH,
    borderRadius: 4 * scaleH,
    marginRight: 6 * scaleW,
    backgroundColor: COLORS.darkColor,
  },
  indicatorButtonActive: {
    backgroundColor: COLORS.buttonColor,
  },
  moreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10 * scaleW,
    paddingVertical: 6 * scaleH,
    borderRadius: 4 * scaleH,
    backgroundColor: COLORS.darkColor,
  },
  settingsButton: {
    padding: 8 * scaleH,
    borderRadius: 6 * scaleH,
    backgroundColor: COLORS.darkColor,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.darkerColor,
    borderTopLeftRadius: 20 * scaleH,
    borderTopRightRadius: 20 * scaleH,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20 * scaleW,
    paddingVertical: 16 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputPlaceHolder,
  },
  modalBody: {
    paddingHorizontal: 20 * scaleW,
    paddingVertical: 16 * scaleH,
  },
  modalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12 * scaleH,
    paddingHorizontal: 16 * scaleW,
    borderRadius: 8 * scaleH,
    marginBottom: 8 * scaleH,
    backgroundColor: COLORS.darkColor,
  },
  modalItemActive: {
    backgroundColor: COLORS.buttonColor,
  },
  modalItemContent: {
    flex: 1,
  },
});

export default ChartControls;
