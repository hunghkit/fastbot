import React, {useState} from 'react';
import {View, StyleSheet, ScrollView} from 'react-native';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import Text from '../Text/Text';
import RadioButton from './RadioButton';
import LayoutContainer from '../Layout/LayoutContainer';

const HorizontalRadioButtonDemo: React.FC = () => {
  const [mainTimeframe, setMainTimeframe] = useState('1h');
  const [orderType, setOrderType] = useState('Market');
  const [tradingMode, setTradingMode] = useState('Swing');

  return (
    <LayoutContainer>
      <ScrollView style={styles.container}>
        <Text font="bold" size={18} color="white" marginBottom={20 * scaleH}>
          Horizontal RadioButton Demo
        </Text>

        {/* Main Timeframe Demo */}
        <View style={styles.section}>
          <Text font="bold" size={14} color="white" marginBottom={12 * scaleH}>
            Main Timeframe (Horizontal with Labels)
          </Text>
          <RadioButton
            options={[
              {
                value: '15m',
                label: '15m',
                description: '15 minutes',
              },
              {
                value: '1h',
                label: '1h',
                description: '1 hour',
              },
              {
                value: '4h',
                label: '4h',
                description: '4 hours',
              },
              {
                value: '1d',
                label: '1d',
                description: '1 day',
              },
            ]}
            value={mainTimeframe}
            onValueChange={setMainTimeframe}
            orientation="horizontal"
            showLabel={true}
          />
          <Text
            font="regular"
            size={12}
            color={COLORS.textDescription}
            marginTop={8 * scaleH}>
            Selected: {mainTimeframe}
          </Text>
        </View>

        {/* Order Type Demo */}
        <View style={styles.section}>
          <Text font="bold" size={14} color="white" marginBottom={12 * scaleH}>
            Order Type (Horizontal with Labels)
          </Text>
          <RadioButton
            options={[
              {
                value: 'Market',
                label: 'Market',
                description: 'Execute immediately',
              },
              {
                value: 'Limit',
                label: 'Limit',
                description: 'Execute at price',
              },
              {
                value: 'Stop-Limit',
                label: 'Stop-Limit',
                description: 'Trigger limit order',
              },
            ]}
            value={orderType}
            onValueChange={setOrderType}
            orientation="horizontal"
            showLabel={true}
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
            Trading Mode (Horizontal with Labels)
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
                description: 'Medium-term',
              },
              {
                value: 'Trend-follow',
                label: 'Trend',
                description: 'Long-term',
              },
            ]}
            value={tradingMode}
            onValueChange={setTradingMode}
            orientation="horizontal"
            showLabel={true}
          />
          <Text
            font="regular"
            size={12}
            color={COLORS.textDescription}
            marginTop={8 * scaleH}>
            Selected: {tradingMode}
          </Text>
        </View>

        {/* Comparison: With vs Without Labels */}
        <View style={styles.section}>
          <Text font="bold" size={14} color="white" marginBottom={12 * scaleH}>
            Comparison: With vs Without Labels
          </Text>

          <Text font="medium" size={12} color="white" marginBottom={8 * scaleH}>
            With Labels (showLabel=true):
          </Text>
          <RadioButton
            options={[
              {value: 'A', label: 'Option A'},
              {value: 'B', label: 'Option B'},
              {value: 'C', label: 'Option C'},
            ]}
            value="A"
            onValueChange={() => {}}
            orientation="horizontal"
            showLabel={true}
          />

          <Text
            font="medium"
            size={12}
            color="white"
            marginTop={16 * scaleH}
            marginBottom={8 * scaleH}>
            Without Labels (showLabel=false):
          </Text>
          <RadioButton
            options={[
              {value: 'A', label: 'Option A'},
              {value: 'B', label: 'Option B'},
              {value: 'C', label: 'Option C'},
            ]}
            value="A"
            onValueChange={() => {}}
            orientation="horizontal"
            showLabel={false}
          />
        </View>

        {/* Layout Information */}
        <View style={styles.section}>
          <Text font="bold" size={14} color="white" marginBottom={12 * scaleH}>
            Layout Information
          </Text>
          <View style={styles.infoContainer}>
            <Text
              font="medium"
              size={12}
              color="white"
              marginBottom={8 * scaleH}>
              Horizontal RadioButton Features:
            </Text>
            <Text
              font="regular"
              size={11}
              color={COLORS.textDescription}
              marginBottom={4 * scaleH}>
              • showLabel=true: Shows text labels next to radio circles
            </Text>
            <Text
              font="regular"
              size={11}
              color={COLORS.textDescription}
              marginBottom={4 * scaleH}>
              • showLabel=false: Shows only radio circles (compact mode)
            </Text>
            <Text
              font="regular"
              size={11}
              color={COLORS.textDescription}
              marginBottom={4 * scaleH}>
              • flexWrap: 'wrap' for responsive layout
            </Text>
            <Text
              font="regular"
              size={11}
              color={COLORS.textDescription}
              marginBottom={4 * scaleH}>
              • gap spacing between items
            </Text>
            <Text font="regular" size={11} color={COLORS.textDescription}>
              • alignItems: 'center' for proper alignment
            </Text>
          </View>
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
  infoContainer: {
    padding: 12 * scaleW,
    backgroundColor: COLORS.inputPlaceHolder,
    borderRadius: 6 * scaleH,
  },
});

export default HorizontalRadioButtonDemo;
