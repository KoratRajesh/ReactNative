import { useEffect } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenFrame } from '@components';
import { Form } from './components';

import { useProfileProgress } from '../../hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const MemeVibeScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };

  const increaseProgress = useProfileProgress(
    (progress) => progress.increaseProgress
  );

  const navigateToLanguageScreen = () => {
    increaseProgress();
    navigation.navigate('MemeLanguage');
  };

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.wrapper, wrapperStyle]}>
        <Form onSubmit={navigateToLanguageScreen} />
      </View>
    </ScreenFrame>
  );
};

export default MemeVibeScreen;
