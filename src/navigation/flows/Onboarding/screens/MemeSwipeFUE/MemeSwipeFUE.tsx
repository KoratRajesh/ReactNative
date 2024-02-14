import * as Haptics from 'expo-haptics';

import { OutlinedText, ScreenFrame, StyledText } from '@components';
import { colors } from '@foundation';
import {
  useFetchInitData,
  useInitDataMutation,
  useUserDetailsMutation,
} from '@hooks';
import {
  AnalyticsManager,
  ContactsManager,
  EventEnum,
  LocationManager,
  NotificationManager,
} from '@managers';
import { useQueryClient } from '@providers';
import { InitData } from '@types';
import { QueryKeyGenerator } from '@utils';
import { useEffect } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FueWrapper } from '../../../PostOnboarding/components';
import { useFinishOnboardingHandler } from '../../providers';
import styles from './styles';
import type { Props } from './types';

const gradientColors = ['#C8E6FA', '#E7F4FD'];

const assetMapping = [
  {
    metaText: (
      <StyledText style={styles.text}>
        After every few swipes, you’ll see a profile compatible with your humor
      </StyledText>
    ),
    lottie: {
      uri: 'https://vormir.schmooze.tech/app-assets/lotties/meme-fue-one.json',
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
      uri: 'https://vormir.schmooze.tech/app-assets/lotties/meme-fue-two.json',
    },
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
    lottie: {
      uri: 'https://vormir.schmooze.tech/app-assets/lotties/meme-fue-three.json',
    },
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
  const { top } = useSafeAreaInsets();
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
