import { useEffect, useReducer } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BaseButton, ScreenFrame, Show, StyledText } from '@components';
import { LoadingFallback } from './components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const RANDOM_MATCH_COUNT = Math.round(Math.random() * 2000 + 4000);

const MemePreferenceResultsScreen = ({ navigation }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const menuWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  const navigateToPremissionsScreen = () => {
    navigation.navigate('Permissions');
  };

  const [isNumberGenerated, markNumberAsGenerated] = useReducer(
    () => true,
    false
  );
  useEffect(() => {
    const timeoutId = setTimeout(markNumberAsGenerated, 5000);
    return () => clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    setTimeout(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, 5000);
  }, []);

  return (
    <ScreenFrame screenName="Onboarding">
      <Show fallback={<LoadingFallback />} when={isNumberGenerated}>
        <View style={styles.wrapper}>
          <FastImage
            style={styles.gif}
            source={{
              uri: 'https://vormir.schmooze.tech/app-assets/gifs/people.gif',
            }}
          />
          <View style={styles.textWrapper}>
            <StyledText style={styles.text} variant="h1">
              Voila! there are {RANDOM_MATCH_COUNT} people like your taste
            </StyledText>
          </View>
          <View style={[styles.menuWrapper, menuWrapperStyle]}>
            <BaseButton
              label="Continue"
              onPress={navigateToPremissionsScreen}
            />
          </View>
        </View>
      </Show>
    </ScreenFrame>
  );
};

export default MemePreferenceResultsScreen;
