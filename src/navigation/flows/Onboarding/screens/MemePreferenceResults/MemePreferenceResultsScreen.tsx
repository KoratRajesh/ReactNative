import { useCallback, useEffect } from 'react';
import * as Haptics from 'expo-haptics';
import { ScreenFrame } from '@components';
import { LoadingFallback } from './components';
import type { Props } from './types';

const MemePreferenceResultsScreen = ({ navigation }: Props) => {
  const navigateToPremissionsScreen = useCallback(() => {
    navigation.navigate('Permissions');
  }, [navigation]);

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
