import { useEffect, useReducer } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenFrame, Show } from '@components';
import { Form, LoadingFallback } from './components';

import { useProfileProgress } from '../../hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const MemeVibeScreen = ({ navigation }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };
  const loadingWrapperStyle = {
    paddingBottom: Math.max(bottom, dimensions[6]),
  };

  const increaseProgress = useProfileProgress(
    (progress) => progress.increaseProgress
  );

  const navigateToLanguageScreen = () => {
    increaseProgress();
    navigation.navigate('MemeLanguage');
  };

  const [hasStartedForm, markFormAsStarted] = useReducer(() => true, false);
  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.wrapper, wrapperStyle]}>
        <Show
          fallback={<Form onSubmit={navigateToLanguageScreen} />}
          when={!hasStartedForm}
        >
          <View style={[styles.loadingWrapper, loadingWrapperStyle]}>
            <LoadingFallback onProceed={markFormAsStarted} />
          </View>
        </Show>
      </View>
    </ScreenFrame>
  );
};

export default MemeVibeScreen;
