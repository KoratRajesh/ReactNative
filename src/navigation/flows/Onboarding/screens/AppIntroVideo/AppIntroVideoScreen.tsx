import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ProgressBar,
  ScreenFrame,
  Show,
  StyledText,
  VideoContent,
} from '@components';
import { View } from 'react-native';
import styles from './styles';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { AVPlaybackStatus, ResizeMode, Video } from 'expo-av';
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
import { Gender } from '@types';
import AnimatedLottieView from 'lottie-react-native';

const menVideo =
  'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media-public/static-assets/app-assets/india-intro-video/intro_for_men.m3u8';
const femaleVideo =
  'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media-public/static-assets/app-assets/india-intro-video/intro_for_women.m3u8';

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

  const videoRef = useRef<Video>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      matchWithGenders: data.matchWithGenders,
    }),
  });

  const useIntroVideo = (): Gender => {
    return useMemo(() => {
      const genders = userDetails?.matchWithGenders ?? [];
      if (genders.includes('Non-Binary')) return 'Female';
      if (genders.includes('Female')) return 'Female';
      if (genders.includes('Male')) return 'Male';
      return 'Male';
    }, []);
  };
  const videoUrl = useIntroVideo() === 'Female' ? menVideo : femaleVideo;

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

  const onPlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (status.isLoaded && status.isPlaying) {
      const position = status.positionMillis ?? 0;
      const duration = status.durationMillis ?? 1;
      const currentProgress = position / duration;
      setProgress(currentProgress);
      if (currentProgress > 0.99) onSubmit();
    }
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
        <View style={styles.videoPlayerWrap}>
          <VideoContent
            ref={videoRef}
            shouldPlay
            isLooping={false}
            // isMuted={isMuted}
            progressUpdateIntervalMillis={100}
            resizeMode={ResizeMode.CONTAIN}
            source={{ uri: videoUrl }}
            onLoad={() => setLoading(false)}
            onLoadStart={() => setLoading(true)}
            onPlaybackStatusUpdate={onPlaybackStatusUpdate}
          />
        </View>
        <Show when={loading}>
          <View style={styles.loaderWrapper}>
            <AnimatedLottieView
              autoPlay
              loop
              cacheComposition={false}
              source={require('@lottie/common/loader.json')}
              style={styles.lottie}
            />
          </View>
        </Show>
        <View style={[styles.bottomWrap, wrapperStyle]}>
          <StyledText style={styles.customizingText}>
            Customizing Your Meme experience
          </StyledText>
          <ProgressBar
            backgroundColor={colors.others.paleBlue}
            borderColor={colors.common.transparent}
            color={colors.primary.yaleBlue}
            progress={progress * 100}
            variant="sm"
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default AppIntroVideoScreen;
