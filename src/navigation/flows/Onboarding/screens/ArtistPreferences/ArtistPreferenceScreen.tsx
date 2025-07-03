import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, dimensions } from '@foundation';

import {
  ArrowIcon,
  ForwardIcon,
  IconButton,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { ProfileProgressBar } from '../../components';

import { useProfileProgress } from '../../hooks';

import { type Props } from './types';

import styles from './styles';
import { useRef, useState } from 'react';
import { ArtistPreferenceForm } from '@navigation/flows/PostOnboarding/components/ArtistPreferenceForm';
import { ArtistPreferenceRef } from '@navigation/flows/PostOnboarding/components/ArtistPreferenceForm/types';
import SearchTermProvider from './providers/SearchTermValueContext';
import { useOnboardingStepsCompletion, useUserDetailsMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const ArtistPreferencesScreen = ({ navigation }: Props) => {
  const { mutate } = useUserDetailsMutation();
  const artistRef = useRef<ArtistPreferenceRef>(null);
  const { top } = useSafeAreaInsets();
  const [watchlistLength, setWatchlistLength] = useState(0);
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const increaseProgress = useProfileProgress(
    (progress) => progress.increaseProgress
  );

  const onUploadSuccess = () => {
    increaseProgress();
    navigation.navigate('WatchlistPreferences');
  };
  const { setSuccessStatus } = useOnboardingStepsCompletion();
  const onDataUploadSuccess = () => {
    setSuccessStatus('artists');
  };

  const handleCountChange = (mapSize: number) => {
    setWatchlistLength(mapSize);
  };

  const onPressContinue = () => {
    const items = artistRef.current?.getMusicItems();
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPlaylist,
      eventName: 'Continue button',
      properties: {
        playlist_added: items?.size ?? 0,
      },
    });
    if (items?.size === 0) {
      mutate({
        isOnboarding: true,
        onboardingStatus: 'ARTISTS',
      });
      return onUploadSuccess();
    } else {
      artistRef.current?.onSubmit();
      onUploadSuccess();
    }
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
              onSuccess={onDataUploadSuccess}
            />
          </View>
          <View style={styles.buttonWrapper}>
            <View style={styles.leftIcon}>
              <IconButton
                isDisabled
                icon={<ForwardIcon size={20} />}
                size="xl"
              />
            </View>
            <StyledText>{watchlistLength} of 4 selected</StyledText>
            <TopNavIconButton
              withBackground
              colorScheme="blue"
              icon={<ArrowIcon color={colors.common.white} size={20} />}
              size="xl"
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
