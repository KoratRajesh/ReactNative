import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dimensions } from '@foundation';

import { BaseButton, ScreenFrame } from '@components';
import { ProfileProgressBar } from '../../components';

import { useProfileProgress } from '../../hooks';

import { type Props } from './types';

import styles from './styles';
import { useRef, useState } from 'react';
import WatchlistPreferencesForm from '@navigation/flows/PostOnboarding/components/WatchlistPreferencesForm';
import { WatchlistPreferenceRef } from '@navigation/flows/PostOnboarding/components/WatchlistPreferencesForm/types';

const ArtistPreferencesScreen = ({ navigation }: Props) => {
  const watchListRef = useRef<WatchlistPreferenceRef>(null);
  const { top } = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };
  const increaseProgress = useProfileProgress(
    (progress) => progress.increaseProgress
  );
  const onUploadSuccess = () => {
    console.log('upload success');
    increaseProgress();
    navigation.navigate('ArtistPreferences');
    setLoading(false);
  };

  const onPressContinue = () => {
    setLoading(true);
    watchListRef.current?.onSubmit();
  };

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.innerWrapper}>
          <ProfileProgressBar />
          <WatchlistPreferencesForm
            ref={watchListRef}
            flow="onboarding"
            onSuccess={onUploadSuccess}
          />
        </View>
      </View>
      <View style={styles.buttonWrapper}>
        <BaseButton
          isDisabled={loading}
          isLoading={loading}
          label="Continue"
          onPress={() => onPressContinue()}
        />
      </View>
    </ScreenFrame>
  );
};

export default ArtistPreferencesScreen;
