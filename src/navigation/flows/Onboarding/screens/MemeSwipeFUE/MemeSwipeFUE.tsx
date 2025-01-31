import * as Haptics from 'expo-haptics';

import { OutlinedText, ScreenFrame, StyledText } from '@components';
import { colors } from '@foundation';
import {
  useAppAssets,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import {
  AnalyticsManager,
  ContactsManager,
  EventEnum,
  LocationManager,
  NotificationManager,
} from '@managers';
import { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FueWrapper } from '../../../PostOnboarding/components';
import { useFinishOnboardingHandler } from '../../providers';
import styles from './styles';
import type { Props } from './types';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const MemeSwipeFUE = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const { mutateAsync: userMutation, isLoading } = useUserDetailsMutation({
    onSuccess: () => completeOnboarding(),
  });
  const { data: profileCompletionPercentage } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });
  const finishOnboarding = useFinishOnboardingHandler();
  const { data: lotties } = useAppAssets({
    select: (data) => ({
      memeOne: data.lotties['meme-fue-one-v1'],
      memeTwo: data.lotties['meme-fue-two'],
      memeThree: data.lotties['meme-fue-three'],
    }),
  });
  const assetMapping = useMemo(() => {
    return [
      {
        metaText: (
          <StyledText style={styles.text}>
            After every few swipes, you’ll see a profile compatible with your
            humor
          </StyledText>
        ),
        lottie: {
          uri: lotties?.memeOne ?? '',
        },
        title: (
          <StyledText style={styles.text} variant="h3">
            Swipe memes to see profiles
          </StyledText>
        ),
      },
      {
        metaText: null,
        lottie: {
          uri: lotties?.memeTwo ?? '',
        },
        title: (
          <StyledText style={styles.text} variant="h3">
            Swipe
            <StyledText
              style={{ color: colors.semantics.aquaGreen }}
              variant="h3"
            >
              {` right `}
            </StyledText>
            on the meme if you like it, and
            <StyledText
              style={{ color: colors.semantics.cinnamonRed }}
              variant="h3"
            >
              {` left `}
            </StyledText>
            if you don’t
          </StyledText>
        ),
      },
      {
        metaText: null,
        lottie: {
          uri: lotties?.memeThree ?? '',
        },
        title: (
          <StyledText style={styles.text} variant="h3">
            Swipe up on the meme if you
            <StyledText
              style={{ color: colors.others.trexPurple }}
              variant="h3"
            >
              {` relate `}
            </StyledText>
            to it
          </StyledText>
        ),
      },
    ];
  }, [lotties?.memeOne, lotties?.memeThree, lotties?.memeTwo]);
  const completeOnboarding = async () => {
    const isNotificationEnabled =
      await NotificationManager.getPermissionStatus();
    const isLocationEnabled = await LocationManager.getPermissionStatus();
    const isContactsEnabled = await ContactsManager.getPermissionStatus();
    AnalyticsManager.registerAppsflyerEventForAttribution(
      'Onboarding Completed'
    );
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPermissionsScreen,
      eventName: 'Finish Onboarding',
      properties: {
        isNotificationEnabled,
        isContactsEnabled,
        isLocationEnabled,
        profileCompletionPercentage: profileCompletionPercentage,
      },
    });
    finishOnboarding();
    primitiveStorage.set(MetaInfoStorageKeys.OpenEditProfileFirstTime, true);
    Haptics.selectionAsync();
  };

  const onSubmit = async () => {
    userMutation({ onboardingStatus: 'COMPLETED', isOnboarding: true });
  };
  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  // useEffect(() => {
  //   AnalyticsManager.logEvent({
  //     eventType: EventEnum.MemeFtue,
  //     eventName: 'Appeared',
  //   });
  // }, []);

  return (
    <ScreenFrame>
      <View style={{ flex: 1, paddingTop: Math.max(top, 48) }}>
        <View style={styles.header}>
          <OutlinedText style={styles.welcomeText} variant="h2-pro">
            How Schmooze works ?
          </OutlinedText>
        </View>

        <FueWrapper
          assets={assetMapping}
          isLoading={isLoading}
          screen="meme"
          onSubmit={onSubmit}
        />
      </View>
    </ScreenFrame>
  );
};

export default MemeSwipeFUE;
