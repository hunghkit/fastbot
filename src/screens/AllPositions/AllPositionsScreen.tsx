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
import CommonHeader from '../../components/CommonHeader/CommonHeader';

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
    <LayoutContainer noBottomSafeArea>
      <CommonHeader
        title="Tất cả Positions"
        showBackButton={true}
        showReloadButton={true}
        showActionButton={true}
        actionButtonText="Close all"
        actionButtonColor={COLORS.warning}
        onBackPress={() => navigation.goBack()}
        onReloadPress={() => loadPositions()}
        onActionPress={handleCloseAll}
        loading={loading}
      />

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
