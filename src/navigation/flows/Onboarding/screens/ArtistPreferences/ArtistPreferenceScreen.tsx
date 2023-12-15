import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dimensions } from '@foundation';

import { BaseButton, ScreenFrame } from '@components';
import { ProfileProgressBar } from '../../components';

import { useProfileProgress } from '../../hooks';

import { type Props } from './types';

import styles from './styles';
import { useRef, useState } from 'react';
import { ArtistPreferenceForm } from '@navigation/flows/PostOnboarding/components/ArtistPreferenceForm';
import { ArtistPreferenceRef } from '@navigation/flows/PostOnboarding/components/ArtistPreferenceForm/types';
import SearchTermProvider from './providers/SearchTermValueContext';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

const ArtistPreferencesScreen = ({ navigation }: Props) => {
  const artistRef = useRef<ArtistPreferenceRef>(null);
  const { top } = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const [watchlistLength, setWatchlistLength] = useState(0);
  const { mutateAsync } = useUserDetailsMutation();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };
  const { data: firstImage } = useUserDetailsQuery({
    select: (data) => data.userMedia[0],
  });

  const increaseProgress = useProfileProgress(
    (progress) => progress.increaseProgress
  );

  const onUploadSuccess = () => {
    increaseProgress();
    navigation.navigate('Schmoozer', {
      profilePic: firstImage?.photoUrl ?? '',
    });
    setLoading(false);
  };
  const handleCountChange = (mapSize: number) => {
    setWatchlistLength(mapSize);
  };

  const onPressContinue = () => {
    const items = artistRef.current?.getMusicItems();
    if (items?.size === 0) {
      onUploadSuccess();
      return;
    }
    setLoading(true);
    mutateAsync({ onboardingStatus: 'ARTISTS' });
    artistRef.current?.onSubmit();
  };

  return (
    <SearchTermProvider>
      <ScreenFrame screenName="Onboarding">
        <View style={{ flex: 1 }}>
          <View style={[styles.wrapper, wrapperStyle]}>
            <ProfileProgressBar progress={7} />
            <ArtistPreferenceForm
              ref={artistRef}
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
    </SearchTermProvider>
  );
};

const ArtistScreenWithContext = (props: Props) => {
  return (
    <SearchTermProvider>
      <ArtistPreferencesScreen {...props} />
    </SearchTermProvider>
  );
};

export default ArtistScreenWithContext;
