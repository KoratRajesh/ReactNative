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
import {
  useFetchInitData,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
// import {
//   OnLoadData,
//   OnProgressData,
//   ResizeMode,
//   VideoRef,
// } from 'react-native-video';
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
import AnimatedLottieView from 'lottie-react-native';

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

  const videoRef = useRef<any>(null); // VideoRef
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0.05);

  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      matchWithGenders: data.matchWithGenders,
    }),
  });

  const { data: onbIntroVideo } = useFetchInitData({
    select: (data) => data.onbIntroVideo,
  });
  const videoUrl = useMemo(() => {
    const genders = userDetails?.matchWithGenders ?? [];
    if (genders.includes('Non-Binary')) return onbIntroVideo?.nonBinary;
    if (genders.includes('Female')) return onbIntroVideo?.female;
    return onbIntroVideo?.male;
  }, [userDetails?.matchWithGenders, onbIntroVideo]);

  const onSubmit = useCallback(() => {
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

  const [duration, setDuration] = useState(0);
  const onVideoEnd = () => {
    onSubmit();
  };
  const onLoadVideo = (data: any) => { // OnLoadData
    setDuration(data.duration);
    setLoading(false);
  };
  const onPlaybackStatusUpdate = (status: any) => { // OnProgressData
    if (duration > 0 && status.currentTime > 0) {
      const currentProgress = status.currentTime / duration;
      setProgress(currentProgress);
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
          <Show when={loading}>
            <View style={styles.loaderWrapper}>
              <AnimatedLottieView
                autoPlay
                cacheComposition
                loop
                source={require('@lottie/meme-preference-results/flying-doge-circle.json')}
                style={styles.lottie}
              />
            </View>
          </Show>
          <View style={styles.videoWrap}>
            {/* <VideoContent
              ref={videoRef}
              progressUpdateInterval={100}
              repeat={false}
              resizeMode={ResizeMode.CONTAIN}
              source={{ uri: videoUrl ?? '' }}
              onEnd={onVideoEnd}
              onLoad={onLoadVideo}
              onLoadStart={() => setLoading(true)}
              onProgress={onPlaybackStatusUpdate}
            /> */}
            {null}
          </View>
        </View>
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
