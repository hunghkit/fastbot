import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import Slider from 'react-native-slider';

import {scaleH, scaleW} from '../../utils/dimensions';

const THEME = {
  background: '#1A1A1A',
  cardBackground: '#2A2A2A',
  primary: '#00C2A8',
  accent: '#FFD54F',
  text: '#FFFFFF',
  textSecondary: '#B0B0B0',
  border: '#3A3A3A',
  error: '#F44336',
};

interface TakeProfitLevel {
  id: string;
  percent: number;
  ratio: number;
}

interface TakeProfitCardProps {
  levels: TakeProfitLevel[];
  onLevelsChange: (levels: TakeProfitLevel[]) => void;
}

export const TakeProfitCard: React.FC<TakeProfitCardProps> = ({
  levels,
  onLevelsChange,
}) => {
  const addLevel = () => {
    const newLevel: TakeProfitLevel = {
      id: Date.now().toString(),
      percent: 25,
      ratio: 1.5,
    };
    onLevelsChange([...levels, newLevel]);
  };

  const removeLevel = (id: string) => {
    onLevelsChange(levels.filter(level => level.id !== id));
  };

  const updateLevel = (
    id: string,
    field: 'percent' | 'ratio',
    value: number,
  ) => {
    onLevelsChange(
      levels.map(level =>
        level.id === id ? {...level, [field]: value} : level,
      ),
    );
  };

  const renderLevel = (level: TakeProfitLevel, index: number) => (
    <View key={level.id} style={styles.levelContainer}>
      <View style={styles.levelHeader}>
        <Text style={styles.levelTitle}>TP {index + 1}</Text>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => removeLevel(level.id)}>
          <Text style={styles.deleteButtonText}>×</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.controlRow}>
        <View style={styles.controlItem}>
          <Text style={styles.controlLabel}>Percent</Text>
          <View style={styles.sliderContainer}>
              <Slider
                style={styles.slider}
                value={level.percent}
                onValueChange={value => updateLevel(level.id, 'percent', value)}
                minimumValue={5}
                maximumValue={100}
                step={5}
                minimumTrackTintColor={THEME.primary}
                maximumTrackTintColor={THEME.border}
                thumbStyle={{
                  backgroundColor: THEME.accent,
                  width: 16,
                  height: 16,
                }}
              />
            <Text style={styles.sliderValue}>{level.percent}%</Text>
          </View>
        </View>

        <View style={styles.controlItem}>
          <Text style={styles.controlLabel}>R:R Ratio</Text>
          <View style={styles.numericInputContainer}>
            <TextInput
              style={styles.numericInput}
              value={level.ratio.toString()}
              onChangeText={text => {
                const numValue = parseFloat(text) || 0;
                updateLevel(level.id, 'ratio', numValue);
              }}
              placeholder="1.5"
              placeholderTextColor={THEME.textSecondary}
              keyboardType="numeric"
            />
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Partial Take Profits</Text>
        <TouchableOpacity style={styles.addButton} onPress={addLevel}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {levels.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No take profit levels configured</Text>
          <Text style={styles.emptySubtext}>Tap + to add a level</Text>
        </View>
      ) : (
        <View style={styles.levelsContainer}>
          {levels.map((level, index) => renderLevel(level, index))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: THEME.cardBackground,
    borderRadius: 12 * scaleW,
    padding: 16 * scaleW,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16 * scaleH,
  },
  title: {
    fontSize: 16 * scaleW,
    fontWeight: '600',
    color: THEME.text,
  },
  addButton: {
    width: 32 * scaleW,
    height: 32 * scaleW,
    borderRadius: 16 * scaleW,
    backgroundColor: THEME.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: THEME.background,
    fontSize: 16 * scaleW,
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 24 * scaleH,
  },
  emptyText: {
    fontSize: 14 * scaleW,
    color: THEME.textSecondary,
    marginBottom: 4 * scaleH,
  },
  emptySubtext: {
    fontSize: 12 * scaleW,
    color: THEME.textSecondary,
  },
  levelsContainer: {
    gap: 16 * scaleH,
  },
  levelContainer: {
    backgroundColor: THEME.background,
    borderRadius: 8 * scaleW,
    padding: 12 * scaleW,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12 * scaleH,
  },
  levelTitle: {
    fontSize: 14 * scaleW,
    fontWeight: '600',
    color: THEME.primary,
  },
  deleteButton: {
    width: 24 * scaleW,
    height: 24 * scaleW,
    borderRadius: 12 * scaleW,
    backgroundColor: THEME.error,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: THEME.text,
    fontSize: 12 * scaleW,
    fontWeight: 'bold',
  },
  controlRow: {
    flexDirection: 'row',
    gap: 12 * scaleW,
  },
  controlItem: {
    flex: 1,
  },
  controlLabel: {
    fontSize: 12 * scaleW,
    color: THEME.textSecondary,
    marginBottom: 8 * scaleH,
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  slider: {
    flex: 1,
    height: 32 * scaleH,
  },
  sliderValue: {
    fontSize: 12 * scaleW,
    color: THEME.accent,
    fontWeight: '600',
    marginLeft: 8 * scaleW,
    minWidth: 40 * scaleW,
    textAlign: 'right',
  },
  numericInputContainer: {
    backgroundColor: THEME.border,
    borderRadius: 6 * scaleW,
    paddingHorizontal: 8 * scaleW,
    height: 32 * scaleH,
    justifyContent: 'center',
  },
  numericInput: {
    fontSize: 12 * scaleW,
    color: THEME.text,
    textAlign: 'center',
  },
});
