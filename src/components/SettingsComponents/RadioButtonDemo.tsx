import React, {useState} from 'react';
import {View, StyleSheet, ScrollView} from 'react-native';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import Text from '../Text/Text';
import RadioButton from './RadioButton';
import LayoutContainer from '../Layout/LayoutContainer';

const RadioButtonDemo: React.FC = () => {
  const [orderType, setOrderType] = useState('Market');
  const [tradingMode, setTradingMode] = useState('Swing');
  const [timeframe, setTimeframe] = useState('1h');

  return (
    <LayoutContainer>
      <ScrollView style={styles.container}>
        <Text font="bold" size={18} color="white" marginBottom={20 * scaleH}>
          RadioButton Demo
        </Text>

        {/* Order Type Demo */}
        <View style={styles.section}>
          <Text font="bold" size={14} color="white" marginBottom={12 * scaleH}>
            Order Type (Vertical)
          </Text>
          <RadioButton
            options={[
              {
                value: 'Market',
                label: 'Market Order',
                description: 'Execute immediately at current market price',
              },
              {
                value: 'Limit',
                label: 'Limit Order',
                description: 'Execute at specified price or better',
              },
              {
                value: 'Stop-Limit',
                label: 'Stop-Limit Order',
                description: 'Trigger limit order when stop price is reached',
              },
            ]}
            value={orderType}
            onValueChange={setOrderType}
            orientation="vertical"
          />
          <Text
            font="regular"
            size={12}
            color={COLORS.textDescription}
            marginTop={8 * scaleH}>
            Selected: {orderType}
          </Text>
        </View>

        {/* Trading Mode Demo */}
        <View style={styles.section}>
          <Text font="bold" size={14} color="white" marginBottom={12 * scaleH}>
            Trading Mode (Horizontal)
          </Text>
          <RadioButton
            options={[
              {
                value: 'Scalping',
                label: 'Scalping',
                description: 'Quick trades',
              },
              {
                value: 'Swing',
                label: 'Swing',
                description: 'Medium-term trades',
              },
              {
                value: 'Trend-follow',
                label: 'Trend Follow',
                description: 'Long-term positions',
              },
            ]}
            value={tradingMode}
            onValueChange={setTradingMode}
            orientation="horizontal"
          />
          <Text
            font="regular"
            size={12}
            color={COLORS.textDescription}
            marginTop={8 * scaleH}>
            Selected: {tradingMode}
          </Text>
        </View>

        {/* Timeframe Demo with Disabled Option */}
        <View style={styles.section}>
          <Text font="bold" size={14} color="white" marginBottom={12 * scaleH}>
            Timeframe (With Disabled Option)
          </Text>
          <RadioButton
            options={[
              {
                value: '15m',
                label: '15 Minutes',
                description: 'Short-term analysis',
              },
              {
                value: '1h',
                label: '1 Hour',
                description: 'Medium-term analysis',
              },
              {
                value: '4h',
                label: '4 Hours',
                description: 'Long-term analysis',
                disabled: true,
              },
              {
                value: '1d',
                label: '1 Day',
                description: 'Daily analysis',
              },
            ]}
            value={timeframe}
            onValueChange={setTimeframe}
            orientation="vertical"
          />
          <Text
            font="regular"
            size={12}
            color={COLORS.textDescription}
            marginTop={8 * scaleH}>
            Selected: {timeframe}
          </Text>
        </View>

        {/* Disabled RadioButton Demo */}
        <View style={styles.section}>
          <Text font="bold" size={14} color="white" marginBottom={12 * scaleH}>
            Disabled RadioButton
          </Text>
          <RadioButton
            options={[
              {
                value: 'Option1',
                label: 'Option 1',
                description: 'This option is disabled',
              },
              {
                value: 'Option2',
                label: 'Option 2',
                description: 'This option is also disabled',
              },
            ]}
            value="Option1"
            onValueChange={() => {}}
            orientation="vertical"
            disabled={true}
          />
        </View>
      </ScrollView>
    </LayoutContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 16 * scaleH,
  },
  section: {
    marginBottom: 24 * scaleH,
    padding: 16 * scaleW,
    backgroundColor: COLORS.darkerColor,
    borderRadius: 8 * scaleH,
  },
});

export default RadioButtonDemo;
