import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef } from 'react';
import { ProgressBar, ScreenFrame, StyledText } from '@components';
import { View } from 'react-native';
import styles from './styles';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { useIsFocused } from '@react-navigation/native';
import { RNVideo, RNVideoRef } from '@components';
import { colors, dimensions, gradients } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Props } from './types';
import { useQueryClient } from '@providers';
import { useFinishOnboardingHandler } from '../../providers';
import {
  AnalyticsManager,
  ContactsManager,
  EventEnum,
  LocationManager,
  NotificationManager,
} from '@managers';
import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { QueryKeyGenerator } from '@utils';

const AppIntroVideoScreen = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const wrapperTopStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const wrapperStyle = { paddingBottom: Math.max(bottom, dimensions[10]) };

  const { mutateAsync: userMutation } = useUserDetailsMutation({
    onSuccess: () => completeOnboarding(),
  });
  const { data: profileCompletionPercentage } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });
  const queryClient = useQueryClient();
  const finishOnboarding = useFinishOnboardingHandler();

  const isFocused = useIsFocused();
  const rnvideoRef = useRef<RNVideoRef>(null);
  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      firstImage: data.userMedia[0].photoUrl,
      gender: data.gender,
    }),
  });

  const imageUrl =
    userDetails?.gender === 'Male'
      ? 'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/memes_5b07d7d7-bdb2-4b74-9160-bdb5e8442579.mp4'
      : 'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/memes_5b07d7d7-bdb2-4b74-9160-bdb5e8442579.mp4';

  const onSubmit = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingSchmoozeGuide,
      eventName: 'Continue button',
    });
    userMutation({ onboardingStatus: 'COMPLETED', isOnboarding: true });
    AnalyticsManager.sendAppEventToAdjust(
      AdjustEventTokenEnum.OnboardingCompleted
    );
  }, [userMutation]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      onSubmit();
    }, 15000);
    return () => {
      clearTimeout(timeout);
    };
  }, [onSubmit]);

  const completeOnboarding = async () => {
    const isNotificationEnabled =
      await NotificationManager.getPermissionStatus();
    const isLocationEnabled = await LocationManager.getPermissionStatus();
    const isContactsEnabled = await ContactsManager.getPermissionStatus();
    AnalyticsManager.registerAppsflyerEventForAttribution(
      'Onboarding Completed'
    );
    queryClient.invalidateQueries({
      queryKey: QueryKeyGenerator.InitData(),
    });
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

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  return (
    <ScreenFrame colors={gradients.primaryBlue} screenName="Onboarding">
      <View style={[styles.wrapper, wrapperTopStyle]}>
        <RNVideo
          ref={rnvideoRef}
          muted
          pictureInPicture
          repeat
          loaderSize="small"
          paused={!isFocused}
          playInBackground={false}
          resizeMode="contain"
          source={{ uri: imageUrl }}
          videoStyles={styles.videoPlayerWrap}
        />
        <View style={[styles.bottomWrap, wrapperStyle]}>
          <StyledText style={styles.customizingText}>
            Customizing Your Meme experience
          </StyledText>
          <ProgressBar
            backgroundColor={colors.others.paleBlue}
            borderColor={colors.common.transparent}
            color={colors.primary.yaleBlue}
            progress={20}
            variant="sm"
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default AppIntroVideoScreen;
