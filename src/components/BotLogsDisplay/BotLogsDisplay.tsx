import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
} from 'react-native';
import Text from '../Text/Text';
import {Icon} from '../Icon';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import {useBotLogs, useBotLogsManagement} from '../../store/botLogs/hooks';
import {BotLog} from '../../store/botLogs';

interface BotLogsDisplayProps {
  botId: string;
  autoScroll?: boolean;
  maxLogs?: number;
}

const BotLogsDisplay: React.FC<BotLogsDisplayProps> = ({
  botId,
  autoScroll = true,
  maxLogs = 100,
}) => {
  const {logs, isLoading} = useBotLogs(botId);
  const {clearBotLogs} = useBotLogsManagement();
  const [filter, setFilter] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const scrollViewRef = useRef<ScrollView>(null);

  // Auto scroll to bottom when new logs arrive
  useEffect(() => {
    if (autoScroll && logs.length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({animated: true});
      }, 100);
    }
  }, [logs.length, autoScroll]);

  // Filter logs based on search and category
  const filteredLogs = logs
    .filter(log => {
      const matchesSearch =
        filter === '' ||
        log.message.toLowerCase().includes(filter.toLowerCase()) ||
        log.details?.toLowerCase().includes(filter.toLowerCase());

      const matchesCategory =
        selectedCategory === 'all' || log.category === selectedCategory;
      const matchesLevel =
        selectedLevel === 'all' || log.level === selectedLevel;

      return matchesSearch && matchesCategory && matchesLevel;
    })
    .slice(0, maxLogs);

  const getLevelColor = (level: BotLog['level']) => {
    switch (level) {
      case 'success':
        return COLORS.textGreen;
      case 'warning':
        return COLORS.textYellow;
      case 'error':
        return COLORS.warning;
      case 'info':
      default:
        return COLORS.textDescription;
    }
  };

  const getLevelIcon = (level: BotLog['level']) => {
    switch (level) {
      case 'success':
        return 'check-circle';
      case 'warning':
        return 'alert-triangle';
      case 'error':
        return 'x-circle';
      case 'info':
      default:
        return 'info';
    }
  };

  const getCategoryIcon = (category: BotLog['category']) => {
    switch (category) {
      case 'analysis':
        return 'bar-chart-2';
      case 'calculation':
        return 'calculator';
      case 'trade':
        return 'trending-up';
      case 'strategy':
        return 'settings';
      case 'system':
      default:
        return 'settings';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const handleClearLogs = () => {
    Alert.alert(
      'Xác nhận xóa',
      'Bạn có chắc chắn muốn xóa tất cả logs của bot này?',
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => clearBotLogs(botId),
        },
      ],
    );
  };

  const categories = [
    {key: 'all', label: 'Tất cả'},
    {key: 'analysis', label: 'Phân tích'},
    {key: 'calculation', label: 'Tính toán'},
    {key: 'trade', label: 'Giao dịch'},
    {key: 'strategy', label: 'Chiến lược'},
    {key: 'system', label: 'Hệ thống'},
  ];

  const levels = [
    {key: 'all', label: 'Tất cả'},
    {key: 'info', label: 'Thông tin'},
    {key: 'success', label: 'Thành công'},
    {key: 'warning', label: 'Cảnh báo'},
    {key: 'error', label: 'Lỗi'},
  ];

  const LogItem: React.FC<{log: BotLog}> = ({log}) => (
    <View style={styles.logItem}>
      <View style={styles.logHeader}>
        <View style={[styles.logInfo, {flex: 1}]}>
          <View style={{flexDirection: 'row'}}>
            <Icon
              name={getLevelIcon(log.level)}
              size={16}
              color={getLevelColor(log.level)}
            />
            <Text
              size={12}
              color={getLevelColor(log.level)}
              marginLeft={4 * scaleW}>
              {formatTimestamp(log.timestamp)}
            </Text>
          </View>
          <View style={{flexDirection: 'row'}}>
            <Icon
              name={getCategoryIcon(log.category)}
              size={14}
              color={COLORS.textDescription}
              marginLeft={8 * scaleW}
            />
            <Text
              size={12}
              color={COLORS.textDescription}
              marginLeft={4 * scaleW}>
              {log.category}
            </Text>
          </View>
        </View>
      </View>

      <Text size={14} color="white" marginTop={4 * scaleH}>
        {log.message}
      </Text>

      {log.details && (
        <Text size={12} color={COLORS.textDescription} marginTop={4 * scaleH}>
          {log.details}
        </Text>
      )}

      {log.data && (
        <View style={styles.dataContainer}>
          <Text size={12} color={COLORS.textDescription}>
            {JSON.stringify(log.data, null, 2)}
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text font="bold" size={18} color="white">
          Bot Logs ({filteredLogs.length})
        </Text>
        <TouchableOpacity style={styles.clearButton} onPress={handleClearLogs}>
          <Icon name="trash-2" size={16} color={COLORS.warning} />
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <View style={styles.searchContainer}>
          <Icon name="search" size={16} color={COLORS.textDescription} />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm logs..."
            placeholderTextColor={COLORS.textDescription}
            value={filter}
            onChangeText={setFilter}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}>
          {categories.map(category => (
            <TouchableOpacity
              key={category.key}
              style={[
                styles.categoryButton,
                selectedCategory === category.key &&
                  styles.categoryButtonActive,
              ]}
              onPress={() => setSelectedCategory(category.key)}>
              <Text
                size={12}
                color={
                  selectedCategory === category.key
                    ? 'white'
                    : COLORS.textDescription
                }>
                {category.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.levelScroll}>
          {levels.map(level => (
            <TouchableOpacity
              key={level.key}
              style={[
                styles.levelButton,
                selectedLevel === level.key && styles.levelButtonActive,
              ]}
              onPress={() => setSelectedLevel(level.key)}>
              <Text
                size={12}
                color={
                  selectedLevel === level.key ? 'white' : COLORS.textDescription
                }>
                {level.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Logs List */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.logsContainer}
        showsVerticalScrollIndicator={false}>
        {filteredLogs.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Icon name="file" size={48} color={COLORS.textDescription} />
            <Text
              font="bold"
              size={16}
              color="white"
              marginTop={16 * scaleH}
              center>
              Không có logs
            </Text>
            <Text
              size={14}
              color={COLORS.textDescription}
              center
              marginTop={8 * scaleH}>
              Bot sẽ tạo logs khi chạy và phân tích thị trường
            </Text>
          </View>
        ) : (
          filteredLogs.map(log => <LogItem key={log.id} log={log} />)
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    padding: 16 * scaleH,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16 * scaleH,
  },
  clearButton: {
    padding: 8 * scaleH,
  },
  filtersContainer: {
    marginBottom: 16 * scaleH,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 8 * scaleH,
    marginBottom: 12 * scaleH,
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 14 * scaleH,
    marginLeft: 8 * scaleW,
  },
  categoryScroll: {
    marginBottom: 8 * scaleH,
  },
  categoryButton: {
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 6 * scaleH,
    backgroundColor: COLORS.darkColor,
    borderRadius: 6 * scaleH,
    marginRight: 8 * scaleW,
  },
  categoryButtonActive: {
    backgroundColor: COLORS.buttonColor,
  },
  levelScroll: {
    marginBottom: 8 * scaleH,
  },
  levelButton: {
    paddingHorizontal: 12 * scaleW,
    paddingVertical: 6 * scaleH,
    backgroundColor: COLORS.darkColor,
    borderRadius: 6 * scaleH,
    marginRight: 8 * scaleW,
  },
  levelButtonActive: {
    backgroundColor: COLORS.buttonColor,
  },
  logsContainer: {
    flex: 1,
  },
  logItem: {
    backgroundColor: COLORS.darkColor,
    borderRadius: 8 * scaleH,
    padding: 12 * scaleH,
    marginBottom: 8 * scaleH,
  },
  logHeader: {
    flexDirection: 'row',
  },
  logInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dataContainer: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 4 * scaleH,
    padding: 8 * scaleH,
    marginTop: 8 * scaleH,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40 * scaleH,
  },
});

export default BotLogsDisplay;
