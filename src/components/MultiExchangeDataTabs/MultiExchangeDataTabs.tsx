import React, {useState, useCallback} from 'react';
import {View, TouchableOpacity, ScrollView} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useSelector} from 'react-redux';
import Text from '../Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import {useMultiExchangeData} from '../../hooks/useMultiExchangeData';
import {selectActiveExchanges} from '../../store/exchange/selectors';
import BalanceList from '../BalanceList/BalanceList';
import PositionsList from '../PositionsList/PositionsList';
import OrdersList from '../OrdersList/OrdersList';
import {formatCurrency} from '../../utils/formatters';

interface MultiExchangeDataTabsProps {
  onBalancePress?: (exchangeKey: string, currency: string) => void;
  onPositionPress?: (exchangeKey: string, positionId: string) => void;
  onOrderPress?: (exchangeKey: string, orderId: string) => void;
  showExchangeName?: boolean;
  compact?: boolean;
}

type TabType = 'balance' | 'positions' | 'orders';

const MultiExchangeDataTabs: React.FC<MultiExchangeDataTabsProps> = ({
  onBalancePress,
  onPositionPress,
  onOrderPress,
  showExchangeName = true,
  compact = false,
}) => {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState<TabType>('balance');
  const {totalBalance, totalPositions, totalOrders} = useMultiExchangeData();
  const activeExchanges = useSelector(selectActiveExchanges);

  const tabs = [
    {
      key: 'balance' as TabType,
      label: 'Balance',
      count: formatCurrency(totalBalance.USDT || 0),
      color: COLORS.primaryColor,
    },
    {
      key: 'positions' as TabType,
      label: 'Positions',
      count: totalPositions,
      color: COLORS.textGreen,
    },
    {
      key: 'orders' as TabType,
      label: 'Orders',
      count: totalOrders,
      color: COLORS.warning,
    },
  ];

  const handleTabPress = useCallback((tab: TabType) => {
    setActiveTab(tab);
  }, []);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'balance':
        return (
          <BalanceList
            onBalancePress={onBalancePress}
            showExchangeName={showExchangeName}
            compact={compact}
          />
        );
      case 'positions':
        return (
          <PositionsList
            onPositionPress={onPositionPress}
            showExchangeName={showExchangeName}
            compact={compact}
          />
        );
      case 'orders':
        return (
          <OrdersList
            onOrderPress={onOrderPress}
            showExchangeName={showExchangeName}
            compact={compact}
          />
        );
      default:
        return null;
    }
  };

  if (activeExchanges.length === 0) {
    return (
      <View
        style={{
          backgroundColor: COLORS.darkerColor,
          borderRadius: 12 * scaleH,
          padding: 20 * scaleH,
          alignItems: 'center',
        }}>
        <Text color={COLORS.textDescription} size={16} center>
          Chưa có exchange nào được kết nối
        </Text>
        <Text color={COLORS.textDescription} size={14} center marginTop={8}>
          Hãy kết nối với exchange để xem dữ liệu
        </Text>
      </View>
    );
  }

  return (
    <View style={{flex: 1}}>
      {/* Tab Header */}
      <View
        style={{
          backgroundColor: COLORS.darkerColor,
          margin: 16 * scaleH,
          borderRadius: 12 * scaleH,
          padding: 4 * scaleH,
        }}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
          }}>
          {tabs.map(tab => (
            <TouchableOpacity
              key={tab.key}
              onPress={() => handleTabPress(tab.key)}
              style={{
                flex: 1,
                backgroundColor:
                  activeTab === tab.key ? COLORS.buttonColor : 'transparent',
                paddingVertical: 12 * scaleH,
                paddingHorizontal: 8 * scaleH,
                borderRadius: 8 * scaleH,
                alignItems: 'center',
                marginHorizontal: 2 * scaleH,
              }}>
              <Text
                font="bold"
                size={14}
                color={
                  activeTab === tab.key ? 'white' : COLORS.textDescription
                }>
                {tab.label}
              </Text>
              <Text
                size={12}
                color={
                  activeTab === tab.key ? 'white' : COLORS.textDescription
                }>
                {tab.count}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      {/* Tab Content */}
      <View style={{flex: 1}}>{renderTabContent()}</View>
    </View>
  );
};

export default MultiExchangeDataTabs;
