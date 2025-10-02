import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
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
  success: '#4CAF50',
  error: '#F44336',
};

interface PairsListProps {
  title: string;
  pairs: string[];
  onPairsChange: (pairs: string[]) => void;
  placeholder?: string;
  type: 'whitelist' | 'blacklist';
}

export const PairsList: React.FC<PairsListProps> = ({
  title,
  pairs,
  onPairsChange,
  placeholder = 'Enter trading pair...',
  type,
}) => {
  const [inputValue, setInputValue] = useState('');

  const addPair = () => {
    if (inputValue.trim() && !pairs.includes(inputValue.trim().toUpperCase())) {
      onPairsChange([...pairs, inputValue.trim().toUpperCase()]);
      setInputValue('');
    }
  };

  const removePair = (pairToRemove: string) => {
    onPairsChange(pairs.filter(pair => pair !== pairToRemove));
  };

  const renderPairItem = ({item}: {item: string}) => (
    <View
      style={[
        styles.pairItem,
        type === 'whitelist' ? styles.whitelistItem : styles.blacklistItem,
      ]}>
      <Text style={styles.pairText}>{item}</Text>
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => removePair(item)}>
        <Text style={styles.removeButtonText}>×</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          value={inputValue}
          onChangeText={setInputValue}
          placeholder={placeholder}
          placeholderTextColor={THEME.textSecondary}
          onSubmitEditing={addPair}
          autoCapitalize="characters"
        />
        <TouchableOpacity style={styles.addButton} onPress={addPair}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {pairs.length > 0 && (
        <FlatList
          data={pairs}
          renderItem={renderPairItem}
          keyExtractor={(item, index) => `${item}-${index}`}
          style={styles.pairsList}
          showsVerticalScrollIndicator={false}
          numColumns={2}
          columnWrapperStyle={styles.row}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8 * scaleH,
  },
  title: {
    fontSize: 14 * scaleW,
    fontWeight: '600',
    color: THEME.text,
    marginBottom: 12 * scaleH,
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
  pairsList: {
    maxHeight: 200 * scaleH,
  },
  row: {
    justifyContent: 'space-between',
  },
  pairItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flex: 0.48,
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 8 * scaleH,
    borderRadius: 8 * scaleW,
    marginBottom: 8 * scaleH,
    borderWidth: 1,
  },
  whitelistItem: {
    backgroundColor: THEME.success + '20',
    borderColor: THEME.success,
  },
  blacklistItem: {
    backgroundColor: THEME.error + '20',
    borderColor: THEME.error,
  },
  pairText: {
    color: THEME.text,
    fontSize: 12 * scaleW,
    fontWeight: '500',
    flex: 1,
  },
  removeButton: {
    width: 20 * scaleW,
    height: 20 * scaleW,
    borderRadius: 10 * scaleW,
    backgroundColor: THEME.error,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8 * scaleW,
  },
  removeButtonText: {
    color: THEME.text,
    fontSize: 12 * scaleW,
    fontWeight: 'bold',
  },
});
