import React, {useState} from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Modal,
  FlatList,
} from 'react-native';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import {Icon} from '../Icon';

interface ExchangeOption {
  id: string;
  name: string;
  isActive: boolean;
}

interface ExchangeDropdownProps {
  value: string;
  options: ExchangeOption[];
  onValueChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

const ExchangeDropdown: React.FC<ExchangeDropdownProps> = ({
  value,
  options,
  onValueChange,
  placeholder = 'Chọn sàn giao dịch',
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = options.find(option => option.id === value);

  const handleSelect = (optionId: string) => {
    onValueChange(optionId);
    setIsOpen(false);
  };

  const renderExchangeOption = ({item}: {item: ExchangeOption}) => (
    <TouchableOpacity
      style={[styles.optionItem, item.id === value && styles.selectedOption]}
      onPress={() => handleSelect(item.id)}
      disabled={disabled}>
      <View style={styles.optionContent}>
        <View style={styles.optionLeft}>
          <Text style={styles.optionName}>{item.name}</Text>
          <View style={[styles.statusContainer]}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: COLORS.textGreen,
                },
              ]}
            />
            <Text style={styles.statusText}>
              {item.isActive ? 'Hoạt động' : 'Không hoạt động'}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.dropdownButton, disabled && styles.disabledButton]}
        onPress={() => !disabled && setIsOpen(true)}>
        <View style={styles.buttonContent}>
          <View style={styles.buttonLeft}>
            <Text style={styles.buttonText}>
              {selectedOption ? selectedOption.name : placeholder}
            </Text>
            {selectedOption && (
              <View style={styles.statusContainer}>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: selectedOption.isActive
                        ? COLORS.textGreen
                        : COLORS.warning,
                    },
                  ]}
                />
                <Text style={styles.statusText}>
                  {selectedOption.isActive ? 'Hoạt động' : 'Không hoạt động'}
                </Text>
              </View>
            )}
          </View>
          <Icon
            name="chevron-down"
            size={16}
            color={disabled ? COLORS.textDescription : COLORS.text}
          />
        </View>
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsOpen(false)}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chọn sàn giao dịch</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setIsOpen(false)}>
                <Icon name="x" size={20} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={options}
              keyExtractor={item => item.id}
              renderItem={renderExchangeOption}
              style={styles.optionsList}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  dropdownButton: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 12 * scaleH,
    borderWidth: 1,
    borderColor: COLORS.inputPlaceHolder,
    minHeight: 48 * scaleH,
  },
  disabledButton: {
    backgroundColor: COLORS.inputPlaceHolder,
    opacity: 0.6,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  buttonLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 16 * scaleW,
  },
  buttonText: {
    fontSize: 16 * scaleH,
    color: COLORS.text,
    fontWeight: '500',
    marginBottom: 4 * scaleH,
  },
  statusContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  statusDot: {
    width: 6 * scaleH,
    height: 6 * scaleH,
    borderRadius: 3 * scaleH,
    marginRight: 6 * scaleW,
  },
  statusText: {
    textAlign: 'right',
    fontSize: 12 * scaleH,
    color: COLORS.textDescription,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20 * scaleW,
  },
  modalContent: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    width: '100%',
    maxHeight: '70%',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 12 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 16 * scaleH,
    fontWeight: '600',
    color: COLORS.text,
  },
  closeButton: {
    padding: 4 * scaleH,
  },
  optionsList: {
    maxHeight: 300 * scaleH,
  },
  optionItem: {
    paddingHorizontal: 16 * scaleW,
    paddingVertical: 12 * scaleH,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  selectedOption: {
    backgroundColor: COLORS.buttonColor + '20',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionLeft: {
    flex: 1,
    alignItems: 'center',
    flexDirection: 'row',
  },
  optionName: {
    fontSize: 16 * scaleH,
    color: COLORS.text,
    fontWeight: '500',
    marginBottom: 4 * scaleH,
  },
});

export default ExchangeDropdown;
