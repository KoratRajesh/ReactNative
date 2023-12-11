import * as Haptics from 'expo-haptics';

import { ScreenFrame, StyledText } from '@components';
import { colors } from '@foundation';
import {
  useFetchInitData,
  useInitDataMutation,
  useUserDetailsMutation,
} from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { InitData } from '@types';
import type { Props } from './types';
import styles from './styles';
import { FueWrapper } from '../../../PostOnboarding/components';
import {
  AnalyticsManager,
  ContactsManager,
  EventEnum,
  LocationManager,
  NotificationManager,
} from '@managers';
import { useFinishOnboardingHandler } from '../../providers';
import { useEffect } from 'react';

const gradientColors = ['#C8E6FA', '#E7F4FD'];

const assetMapping = [
  {
    metaText: (
      <StyledText style={styles.text}>
        After every few swipes, you’ll see a profile compatible with your humor
      </StyledText>
    ),
    lottie: require('@lottie/meme-fue/meme-fue-one.json'),
    title: (
      <StyledText style={styles.text} variant="h3">
        Swipe memes to see profiles
      </StyledText>
    ),
  },
  {
    metaText: null,
    lottie: require('@lottie/meme-fue/meme-fue-two.json'),
    title: (
      <StyledText style={styles.text} variant="h3">
        Swipe
        <StyledText style={{ color: colors.emeraldGreen }} variant="h3">
          {` right `}
        </StyledText>
        on the meme if you like it, and
        <StyledText style={{ color: colors.cinnabarRed }} variant="h3">
          {` left `}
        </StyledText>
        if you don’t
      </StyledText>
    ),
  },
  {
    metaText: null,
    lottie: require('@lottie/meme-fue/meme-fue-three.json'),
    title: (
      <StyledText style={styles.text} variant="h3">
        Swipe up on the meme if you
        <StyledText style={{ color: colors.trexPurple }} variant="h3">
          {` relate `}
        </StyledText>
        to it
      </StyledText>
    ),
  },
];

const MemeSwipeFUE = ({ navigation }: Props) => {
  const queryClient = useQueryClient();
  const { mutateAsync, isLoading } = useInitDataMutation({
    onSuccess: () => completeOnboarding(),
  });
  const { mutateAsync: userMutation } = useUserDetailsMutation();
  const { data: userConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const finishOnboarding = useFinishOnboardingHandler();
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
      },
    });
    finishOnboarding();
    Haptics.selectionAsync();
  };

  const onSubmit = async () => {
    mutateAsync({ memeFUEShown: true });
    userMutation({ onboardingStatus: 'COMPLETED' });
    if (!userConfig) return;
    queryClient.setQueryData(
      QueryKeyGenerator.InitData(),
      (prev: InitData) => ({
        ...prev,
        userAppConfig: { ...prev.userAppConfig, memeFUEShown: true },
      })
    );
  };
  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeFtue,
      eventName: 'Appeared',
    });
  }, []);

  return (
    <ScreenFrame colors={gradientColors}>
      <FueWrapper
        assets={assetMapping}
        isLoading={isLoading}
        screen="meme"
        onSubmit={onSubmit}
      />
    </ScreenFrame>
  );
};

export default MemeSwipeFUE;
