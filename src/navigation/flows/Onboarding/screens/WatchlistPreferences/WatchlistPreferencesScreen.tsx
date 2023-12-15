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
import SearchTermProvider from '../ArtistPreferences/providers/SearchTermValueContext';
import { useUserDetailsMutation } from '@hooks';

const WatchlistPreferencesScreen = ({ navigation }: Props) => {
  const watchListRef = useRef<WatchlistPreferenceRef>(null);
  const { top } = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };
  const { mutateAsync } = useUserDetailsMutation();
  const [watchlistLength, setWatchlistLength] = useState(0);
  const increaseProgress = useProfileProgress(
    (progress) => progress.increaseProgress
  );
  const onUploadSuccess = () => {
    increaseProgress();
    navigation.navigate('ArtistPreferences');
    setLoading(false);
  };

  const handleCountChange = (mapSize: number) => {
    setWatchlistLength(mapSize);
  };

  const onPressContinue = () => {
    const items = watchListRef.current?.getWatchlistItems();
    if (items?.size === 0) {
      onUploadSuccess();
      return;
    }
    mutateAsync({ onboardingStatus: 'WATCHLIST' });

    setLoading(true);
    watchListRef.current?.onSubmit();
  };

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={{ flex: 1 }}>
        <View style={[styles.wrapper, wrapperStyle]}>
          <ProfileProgressBar progress={6} />
          <WatchlistPreferencesForm
            ref={watchListRef}
            flow="onboarding"
            handleCountChange={handleCountChange}
            onSuccess={onUploadSuccess}
          />
        </View>
        <View style={styles.buttonWrapper}>
          <BaseButton
            isDisabled={loading}
            isLoading={loading}
            label={watchlistLength != 0 ? 'Continue' : 'Skip'}
            onPress={onPressContinue}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

const WatchlistScreenWithContext = (props: Props) => {
  return (
    <SearchTermProvider>
      <WatchlistPreferencesScreen {...props} />
    </SearchTermProvider>
  );
};

export default WatchlistScreenWithContext;
