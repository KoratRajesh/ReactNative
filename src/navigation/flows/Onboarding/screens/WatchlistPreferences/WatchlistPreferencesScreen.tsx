import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dimensions } from '@foundation';

import { PrimaryButton, ScreenFrame, StyledText } from '@components';
import { ProfileProgressBar } from '../../components';

import { useProfileProgress } from '../../hooks';

import { type Props } from './types';

import {
  useOnboardingStepsCompletion,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import WatchlistPreferencesForm from '@navigation/flows/PostOnboarding/components/WatchlistPreferencesForm';
import { WatchlistPreferenceRef } from '@navigation/flows/PostOnboarding/components/WatchlistPreferencesForm/types';
import { useRef, useState } from 'react';
import SearchTermProvider from '../ArtistPreferences/providers/SearchTermValueContext';
import styles from './styles';

const WatchlistPreferencesScreen = ({ navigation }: Props) => {
  const { mutate } = useUserDetailsMutation();
  const watchListRef = useRef<WatchlistPreferenceRef>(null);
  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const [watchlistLength, setWatchlistLength] = useState(0);
  const increaseProgress = useProfileProgress(
    (progress) => progress.increaseProgress
  );
  const { data: userData } = useUserDetailsQuery();
  const onUploadSuccess = () => {
    increaseProgress();
    navigation.navigate('ArtistPreferences');
  };
  const { setSuccessStatus } = useOnboardingStepsCompletion();
  const onDataUploadSuccess = () => {
    setSuccessStatus('watchlist');
  };

  const handleCountChange = (mapSize: number) => {
    setWatchlistLength(mapSize);
  };

  const onPressContinue = () => {
    const items = watchListRef.current?.getWatchlistItems();
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingBingelist,
      eventName: 'Continue button',
      properties: {
        bingelist_added: items?.size ?? 0,
      },
    });
    if (items?.size === 0) {
      mutate({
        onboardingStatus: 'WATCHLIST',
        isOnboarding: true,
      });
      return onUploadSuccess();
    }
    watchListRef.current?.onSubmit();
    onUploadSuccess();
  };

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={{ flex: 1 }}>
        <View style={[styles.wrapper, wrapperStyle]}>
          <ProfileProgressBar
            flowName={userData?.flowName}
            stepName="WatchlistPreferences"
          />
          <WatchlistPreferencesForm
            ref={watchListRef}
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
            <IconButton isDisabled icon={<ForwardIcon size={20} />} size="xl" />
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
