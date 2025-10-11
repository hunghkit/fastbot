import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from 'react-native';

import {scaleH, scaleW} from '../../utils/dimensions';

const THEME = {
  background: '#1A1A1A',
  cardBackground: '#2A2A2A',
  primary: '#00C2A8',
  accent: '#FFD54F',
  text: '#FFFFFF',
  textSecondary: '#B0B0B0',
  border: '#3A3A3A',
};

interface ChipInputProps {
  chips: string[];
  onChipsChange: (chips: string[]) => void;
  placeholder?: string;
  addButtonText?: string;
}

export const ChipInput: React.FC<ChipInputProps> = ({
  chips,
  onChipsChange,
  placeholder = 'Enter value...',
  addButtonText = 'Add',
}) => {
  const [inputValue, setInputValue] = useState('');

  const addChip = () => {
    if (inputValue.trim() && !chips.includes(inputValue.trim())) {
      onChipsChange([...chips, inputValue.trim()]);
      setInputValue('');
    }
  };

  const removeChip = (chipToRemove: string) => {
    onChipsChange(chips.filter(chip => chip !== chipToRemove));
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          value={inputValue}
          onChangeText={setInputValue}
          placeholder={placeholder}
          placeholderTextColor={THEME.textSecondary}
          onSubmitEditing={addChip}
        />
        <TouchableOpacity style={styles.addButton} onPress={addChip}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.chipsContainer}>
        {chips?.map((chip, index) => (
          <View key={index} style={styles.chip}>
            <Text style={styles.chipText}>{chip}</Text>
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => removeChip(chip)}>
              <Text style={styles.removeButtonText}>×</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // Container styles
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.border,
    borderRadius: 8 * scaleW,
    marginBottom: 12 * scaleH,
  },
  textInput: {
    flex: 1,
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 12 * scaleH,
    fontSize: 14 * scaleW,
    color: THEME.text,
  },
  addButton: {
    backgroundColor: THEME.primary,
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 12 * scaleH,
    borderTopRightRadius: 8 * scaleW,
    borderBottomRightRadius: 8 * scaleW,
  },
  addButtonText: {
    color: THEME.background,
    fontSize: 16 * scaleW,
    fontWeight: 'bold',
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8 * scaleW,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.primary + '20',
    borderRadius: 20 * scaleW,
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 6 * scaleH,
    borderWidth: 1,
    borderColor: THEME.primary,
  },
  chipText: {
    color: THEME.primary,
    fontSize: 12 * scaleW,
    fontWeight: '500',
  },
  removeButton: {
    marginLeft: 8 * scaleW,
    width: 16 * scaleW,
    height: 16 * scaleW,
    borderRadius: 8 * scaleW,
    backgroundColor: THEME.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: THEME.background,
    fontSize: 12 * scaleW,
    fontWeight: 'bold',
  },
});
