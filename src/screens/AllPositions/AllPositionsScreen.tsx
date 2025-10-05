import {View, TouchableOpacity, StatusBar} from 'react-native';
import React, {useEffect} from 'react';
import {useNavigation} from '@react-navigation/native';
import Text from '../../components/Text/Text';
import {COLORS} from '../../constants/theme';
import {scaleH} from '../../utils/dimensions';
import {useCCXTPositions} from '../../store/ccxt/hooks';
import Reload from '../../components/svg/Reload';
import PositionsList from '../Dashboard/components/PositionsList';
import ArrowLeft from '../../components/svg/ArrowLeft';
import LayoutContainer from '../../components/Layout/LayoutContainer';

const AllPositionsScreen: React.FC = () => {
  const navigation = useNavigation();
  const {positions, loading, error, loadPositions} = useCCXTPositions();

  useEffect(() => {
    loadPositions();
  }, []);

  const handleCloseAll = () => {
    // TODO: Implement close all positions
    console.log('Close all positions');
  };

  return (
    <LayoutContainer padding={0}>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 30 * scaleH,
          paddingHorizontal: 20 * scaleH,
          paddingBottom: 20 * scaleH,
        }}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8 * scaleH,
          }}>
          <ArrowLeft />
          <Text size={18} font="bold" color="white">
            Tất cả Positions
          </Text>
        </TouchableOpacity>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12 * scaleH,
          }}>
          <TouchableOpacity
            onPress={() => {
              loadPositions();
            }}>
            <Reload loading={loading} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleCloseAll}
            style={{
              backgroundColor: COLORS.warning,
              paddingHorizontal: 12 * scaleH,
              paddingVertical: 6 * scaleH,
              borderRadius: 4 * scaleH,
            }}>
            <Text font="medium" size={12} color="white">
              Close all
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <View style={{flex: 1, paddingHorizontal: 20 * scaleH}}>
        <PositionsList
          positions={positions}
          loading={loading}
          error={error}
          onRefresh={loadPositions}
          onCloseAll={handleCloseAll}
        />
      </View>
    </LayoutContainer>
  );
};

export default AllPositionsScreen;
