import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dimensions } from '@foundation';

import { PrimaryButton, ScreenFrame, StyledText } from '@components';
import { ProfileProgressBar } from '../../components';

import { useProfileProgress } from '../../hooks';

import { type Props } from './types';

import styles from './styles';
import { useRef, useState } from 'react';
import { ArtistPreferenceForm } from '@navigation/flows/PostOnboarding/components/ArtistPreferenceForm';
import { ArtistPreferenceRef } from '@navigation/flows/PostOnboarding/components/ArtistPreferenceForm/types';
import SearchTermProvider from './providers/SearchTermValueContext';
import {
  useOnboardingStepsCompletion,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const ArtistPreferencesScreen = ({ navigation }: Props) => {
  const { mutate } = useUserDetailsMutation();
  const { data: userData } = useUserDetailsQuery();
  const artistRef = useRef<ArtistPreferenceRef>(null);
  const { top, bottom } = useSafeAreaInsets();
  const [watchlistLength, setWatchlistLength] = useState(0);
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const increaseProgress = useProfileProgress(
    (progress) => progress.increaseProgress
  );

  const onUploadSuccess = () => {
    increaseProgress();
    navigation.navigate('PhotoUpload', {
      incognitoStatus: !!userData?.incognitoStatus,
      showPicker: false,
    });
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
            <ProfileProgressBar
              flowName={userData?.flowName}
              stepName="ArtistPreferences"
            />
            <ArtistPreferenceForm
              ref={artistRef}
              flow="onboarding"
              handleCountChange={handleCountChange}
              onSuccess={onDataUploadSuccess}
            />
          </View>
          <View
            style={[
              styles.buttonWrapper,
              {
                flexDirection: 'column',
                flex: 1,
                paddingBottom: bottom + dimensions[4],
              },
            ]}
          >
            <StyledText>{watchlistLength} of 4 selected</StyledText>
            <View style={{ width: '100%', marginTop: dimensions[3] }}>
              <PrimaryButton
                label={watchlistLength === 0 ? `I’ll add later` : 'Continue'}
                size="xl"
                onPress={onPressContinue}
              />
            </View>
            {/* <View style={styles.leftIcon}>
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
            /> */}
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
