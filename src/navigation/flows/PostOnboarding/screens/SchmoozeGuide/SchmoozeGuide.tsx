import { useMemo } from 'react';

import {
  CrossIcon,
  OutlinedText,
  ScreenFrame,
  TopNavIconButton,
} from '@components';

import { FueWrapper } from '../../../PostOnboarding/components';

import type { Props } from './types';
import { memeAssets } from './memeAssets';
import { matchAssets } from './matchAssets';
import { View } from 'react-native';
import { dimensions } from '@foundation';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const gradientColors = ['#C8E6FA', '#E7F4FD'];

const SchmoozeGuideScreen = ({ navigation, route }: Props) => {
  //   const queryClient = useQueryClient();
  const { top } = useSafeAreaInsets();

  const assetMapping = useMemo(() => {
    if (route.params.guideType === 'match') {
      return matchAssets;
    } else {
      return memeAssets;
    }
  }, [route.params.guideType]);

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
            {route.params.guideType === 'match' ? `Match Guide` : `Meme Guide`}
          </OutlinedText>
        </View>
        <FueWrapper
          assets={assetMapping}
          isLoading={false}
          screen="guide"
          onSubmit={navigateToPreviousScreen}
        />
      </View>
    </ScreenFrame>
  );
};

export default SchmoozeGuideScreen;
