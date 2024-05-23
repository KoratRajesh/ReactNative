import { useMemo } from 'react';

import {
  CrossIcon,
  OutlinedText,
  ScreenFrame,
  TopNavIconButton,
} from '@components';

import { FueWrapper } from '../../../PostOnboarding/components';

import type { Props } from './types';
import { useMemeAssets } from './useMemeAssets';
import { useSchmoozeAssets } from './useSchmoozeAssets';
import { useMatchAssets } from './useMatchAssets';
import { View } from 'react-native';
import { dimensions } from '@foundation';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const gradientColors = ['#C8E6FA', '#E7F4FD'];

const SchmoozeGuideScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const { assets: matchAssets } = useMatchAssets();
  const { assets: memeAssets } = useMemeAssets();
  const { assets: schmoozeAssets } = useSchmoozeAssets();

  const assetMapping = useMemo(() => {
    return {
      meme: memeAssets,
      match: matchAssets,
      schmooze: schmoozeAssets,
    };
  }, [matchAssets, memeAssets, schmoozeAssets]);

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <ScreenFrame colors={gradientColors}>
      <View style={{ flex: 1, paddingTop: Math.max(top, 48) }}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<CrossIcon size={dimensions[4.5]} />}
            onPress={navigateToPreviousScreen}
          />
          <OutlinedText>
            {route.params.guideType === 'meme' ? `Meme Guide` : `Match Guide`}
          </OutlinedText>
        </View>
        <FueWrapper
          assets={assetMapping[route.params.guideType]}
          isLoading={false}
          screen="guide"
          onSubmit={navigateToPreviousScreen}
        />
      </View>
    </ScreenFrame>
  );
};

export default SchmoozeGuideScreen;
