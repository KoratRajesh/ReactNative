import * as Haptics from 'expo-haptics';

import { useCallback, useEffect } from 'react';

import { LoadingFallback } from './components';
import type { Props } from './types';
import { ScreenFrame } from '@components';
import { useInitDataMutation } from '@hooks';

const MemePreferenceResultsScreen = ({ navigation }: Props) => {
  const { mutate: initData } = useInitDataMutation();
  const navigateToPremissionsScreen = useCallback(() => {
    initData({ memeVibeModalShown: true });
    navigation.navigate('Permissions');
  }, [initData, navigation]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      navigateToPremissionsScreen();
    }, 2300);
    return () => clearTimeout(timeoutId);
  }, [navigateToPremissionsScreen]);

  useEffect(() => {
    setTimeout(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, 5000);
  }, []);

  return (
    <ScreenFrame screenName="Onboarding">
      <LoadingFallback />
    </ScreenFrame>
  );
};

export default MemePreferenceResultsScreen;
