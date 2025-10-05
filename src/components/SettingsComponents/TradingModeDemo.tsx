import React, {useState} from 'react';
import {View, StyleSheet, ScrollView} from 'react-native';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import Text from '../Text/Text';
import RadioButton from './RadioButton';
import LayoutContainer from '../Layout/LayoutContainer';

const TradingModeDemo: React.FC = () => {
  const [tradingMode, setTradingMode] = useState('Swing');

  return (
    <LayoutContainer>
      <ScrollView style={styles.container}>
        <Text font="bold" size={18} color="white" marginBottom={20 * scaleH}>
          Trading Mode Demo
        </Text>

        {/* Trading Mode Demo */}
        <View style={styles.section}>
          <Text font="bold" size={14} color="white" marginBottom={12 * scaleH}>
            Trading Mode Selection
          </Text>
          <RadioButton
            options={[
              {
                value: 'Scalping',
                label: 'Scalping',
                description: 'Quick trades with small profits',
              },
              {
                value: 'Swing',
                label: 'Swing Trading',
                description: 'Medium-term trades holding for days',
              },
              {
                value: 'Trend-follow',
                label: 'Trend Following',
                description: 'Long-term positions following trends',
              },
            ]}
            value={tradingMode}
            onValueChange={setTradingMode}
            orientation="vertical"
          />
          <Text
            font="regular"
            size={12}
            color={COLORS.textDescription}
            marginTop={8 * scaleH}>
            Selected: {tradingMode}
          </Text>
        </View>

        {/* Trading Mode Info */}
        <View style={styles.section}>
          <Text font="bold" size={14} color="white" marginBottom={12 * scaleH}>
            Trading Mode Information
          </Text>
          {tradingMode === 'Scalping' && (
            <View style={styles.infoContainer}>
              <Text
                font="medium"
                size={12}
                color="white"
                marginBottom={8 * scaleH}>
                Scalping Strategy:
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • Very short-term trades (minutes to hours)
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • Small profit targets (0.1% - 0.5%)
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • High frequency trading
              </Text>
              <Text font="regular" size={11} color={COLORS.textDescription}>
                • Requires quick decision making
              </Text>
            </View>
          )}

          {tradingMode === 'Swing' && (
            <View style={styles.infoContainer}>
              <Text
                font="medium"
                size={12}
                color="white"
                marginBottom={8 * scaleH}>
                Swing Trading Strategy:
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • Medium-term trades (days to weeks)
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • Moderate profit targets (1% - 5%)
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • Balanced risk-reward ratio
              </Text>
              <Text font="regular" size={11} color={COLORS.textDescription}>
                • Good for part-time traders
              </Text>
            </View>
          )}

          {tradingMode === 'Trend-follow' && (
            <View style={styles.infoContainer}>
              <Text
                font="medium"
                size={12}
                color="white"
                marginBottom={8 * scaleH}>
                Trend Following Strategy:
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • Long-term trades (weeks to months)
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • Large profit targets (5% - 20%)
              </Text>
              <Text
                font="regular"
                size={11}
                color={COLORS.textDescription}
                marginBottom={4 * scaleH}>
                • Lower frequency trading
              </Text>
              <Text font="regular" size={11} color={COLORS.textDescription}>
                • Requires patience and discipline
              </Text>
            </View>
          )}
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

export default TradingModeDemo;
