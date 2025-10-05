import React, {useState} from 'react';
import {View, StyleSheet, ScrollView} from 'react-native';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import Text from '../Text/Text';
import RadioButton from './RadioButton';
import LayoutContainer from '../Layout/LayoutContainer';

const MainTimeframeDemo: React.FC = () => {
  const [mainTimeframe, setMainTimeframe] = useState('1h');

  return (
    <LayoutContainer>
      <ScrollView style={styles.container}>
        <Text font="bold" size={18} color="white" marginBottom={20 * scaleH}>
          Main Timeframe Demo
        </Text>

        {/* Main Timeframe Demo */}
        <View style={styles.section}>
          <Text font="bold" size={14} color="white" marginBottom={12 * scaleH}>
            Main Timeframe Selection (Horizontal Row)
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
          />
          <Text
            font="regular"
            size={12}
            color={COLORS.textDescription}
            marginTop={8 * scaleH}>
            Selected: {mainTimeframe}
          </Text>
        </View>

        {/* Timeframe Information */}
        <View style={styles.section}>
          <Text font="bold" size={14} color="white" marginBottom={12 * scaleH}>
            Timeframe Information
          </Text>
          {mainTimeframe === '15m' && (
            <View style={styles.infoContainer}>
              <Text
                font="medium"
                size={12}
                color="white"
                marginBottom={8 * scaleH}>
                15 Minutes Timeframe:
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • Very short-term analysis
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • Good for scalping strategies
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • High frequency signals
              </Text>
              <Text font="regular" size={11} color={COLORS.textDescription}>
                • Requires quick decision making
              </Text>
            </View>
          )}

          {mainTimeframe === '1h' && (
            <View style={styles.infoContainer}>
              <Text
                font="medium"
                size={12}
                color="white"
                marginBottom={8 * scaleH}>
                1 Hour Timeframe:
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • Balanced short to medium-term analysis
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • Good for swing trading
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • Moderate signal frequency
              </Text>
              <Text font="regular" size={11} color={COLORS.textDescription}>
                • Most popular choice for bots
              </Text>
            </View>
          )}

          {mainTimeframe === '4h' && (
            <View style={styles.infoContainer}>
              <Text
                font="medium"
                size={12}
                color="white"
                marginBottom={8 * scaleH}>
                4 Hours Timeframe:
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • Medium-term analysis
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • Good for position trading
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • Lower signal frequency
              </Text>
              <Text font="regular" size={11} color={COLORS.textDescription}>
                • More reliable signals
              </Text>
            </View>
          )}

          {mainTimeframe === '1d' && (
            <View style={styles.infoContainer}>
              <Text
                font="medium"
                size={12}
                color="white"
                marginBottom={8 * scaleH}>
                1 Day Timeframe:
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • Long-term analysis
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • Good for trend following
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • Low signal frequency
              </Text>
              <Text font="regular" size={11} color={COLORS.textDescription}>
                • Highest signal reliability
              </Text>
            </View>
          )}
        </View>

        {/* Comparison Table */}
        <View style={styles.section}>
          <Text font="bold" size={14} color="white" marginBottom={12 * scaleH}>
            Timeframe Comparison
          </Text>
          <View style={styles.tableContainer}>
            <View style={styles.tableRow}>
              <Text
                font="medium"
                size={11}
                color="white"
                style={styles.tableCell}>
                Timeframe
              </Text>
              <Text
                font="medium"
                size={11}
                color="white"
                style={styles.tableCell}>
                Signal Frequency
              </Text>
              <Text
                font="medium"
                size={11}
                color="white"
                style={styles.tableCell}>
                Best For
              </Text>
            </View>
            <View style={styles.tableRow}>
              <Text
                font="regular"
                size={10}
                color={COLORS.textDescription}
                style={styles.tableCell}>
                15m
              </Text>
              <Text
                font="regular"
                size={10}
                color={COLORS.textDescription}
                style={styles.tableCell}>
                High
              </Text>
              <Text
                font="regular"
                size={10}
                color={COLORS.textDescription}
                style={styles.tableCell}>
                Scalping
              </Text>
            </View>
            <View style={styles.tableRow}>
              <Text
                font="regular"
                size={10}
                color={COLORS.textDescription}
                style={styles.tableCell}>
                1h
              </Text>
              <Text
                font="regular"
                size={10}
                color={COLORS.textDescription}
                style={styles.tableCell}>
                Medium
              </Text>
              <Text
                font="regular"
                size={10}
                color={COLORS.textDescription}
                style={styles.tableCell}>
                Swing
              </Text>
            </View>
            <View style={styles.tableRow}>
              <Text
                font="regular"
                size={10}
                color={COLORS.textDescription}
                style={styles.tableCell}>
                4h
              </Text>
              <Text
                font="regular"
                size={10}
                color={COLORS.textDescription}
                style={styles.tableCell}>
                Low
              </Text>
              <Text
                font="regular"
                size={10}
                color={COLORS.textDescription}
                style={styles.tableCell}>
                Position
              </Text>
            </View>
            <View style={styles.tableRow}>
              <Text
                font="regular"
                size={10}
                color={COLORS.textDescription}
                style={styles.tableCell}>
                1d
              </Text>
              <Text
                font="regular"
                size={10}
                color={COLORS.textDescription}
                style={styles.tableCell}>
                Very Low
              </Text>
              <Text
                font="regular"
                size={10}
                color={COLORS.textDescription}
                style={styles.tableCell}>
                Trend
              </Text>
            </View>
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
  tableContainer: {
    backgroundColor: COLORS.inputPlaceHolder,
    borderRadius: 6 * scaleH,
    padding: 8 * scaleW,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 4 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.darkerColor,
  },
  tableCell: {
    flex: 1,
    textAlign: 'center',
  },
});

export default MainTimeframeDemo;
