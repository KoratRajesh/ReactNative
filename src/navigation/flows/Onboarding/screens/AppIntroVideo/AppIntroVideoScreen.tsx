import * as Haptics from 'expo-haptics';

import {
  AnalyticsManager,
  ContactsManager,
  EventEnum,
  LocationManager,
  NotificationManager,
} from '@managers';
import {
  ArrowIcon,
  ProgressBar,
  ScreenFrame,
  Show,
  StyledText,
  VideoContent,
} from '@components';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import {
  OnLoadData,
  OnProgressData,
  ResizeMode,
  VideoRef,
} from 'react-native-video';
import { TouchableOpacity, View } from 'react-native';
import { borderRadii, colors, dimensions, gradients } from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useFetchInitData,
  useOnboardingFieldGuard,
  useSendFacebookEventMutation,
  useUserDetailsMutation,
  useUserDetailsQuery,
  useWelcomeApiQuery,
} from '@hooks';

import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import AnimatedLottieView from 'lottie-react-native';
import { FlowName } from '@api/v1/auth/types';
import { Props } from './types';
import { QueryKeyGenerator } from '@utils';
import styles from './styles';
import { useFinishOnboardingHandler } from '../../providers';
import { useQueryClient } from '@providers';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const AppIntroVideoScreen = ({ navigation }: Props) => {
  const { data: welcomeData } = useWelcomeApiQuery();
  const { top, bottom } = useSafeAreaInsets();
  const wrapperTopStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const { data: userData } = useUserDetailsQuery();
  const profileCompletionPercentage = userData?.profileCompletionPercentage;
  const isAduser =
    userData?.flowName === FlowName.EXPLORE_MODE ||
    userData?.flowName === FlowName.LOW_EFFORT;
  const wrapperStyle = {
    paddingBottom: isAduser
      ? bottom + dimensions[3]
      : Math.max(bottom, dimensions[10]),
  };

  const { mutateAsync: userMutation } = useUserDetailsMutation({
    onSuccess: () => completeOnboarding(),
  });

  const queryClient = useQueryClient();
  const finishOnboarding = useFinishOnboardingHandler();

  const videoRef = useRef<VideoRef>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0.01);

  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      matchWithGenders: data.matchWithGenders,
      gender: data.gender,
      firstName: data.firstName,
      dobTs: data.dobTs,
      datingIntentions: data.datingIntentions,
    }),
  });

  const { checkAndRedirect } = useOnboardingFieldGuard({
    screen: 'AppIntroVideo',
    navigateTo: (screen) => navigation.navigate(screen),
  });

  const { mutate: facebookAdMutate } = useSendFacebookEventMutation({});

  const { data: onbIntroVideo } = useFetchInitData({
    select: (data) => data.onbIntroVideo,
  });
  const videoUrl = useMemo(() => {
    const genders = userDetails?.matchWithGenders ?? [];
    if (genders.includes('Non-Binary')) return onbIntroVideo?.nonBinary;
    if (genders.includes('Female')) return onbIntroVideo?.female;
    return onbIntroVideo?.male;
  }, [userDetails?.matchWithGenders, onbIntroVideo]);

  const onSubmit = useCallback(async () => {
    const redirected = await checkAndRedirect();
    if (redirected) return;

    if (userDetails?.gender != 'Non-Binary') {
      AnalyticsManager.registerAdsEvent(
        `${userDetails?.gender?.toLowerCase()}_user_signed_up`
      );

      AnalyticsManager.sendAppEventToAdjust(
        userDetails?.gender === 'Male'
          ? AdjustEventTokenEnum.MaleUserSignedUp
          : AdjustEventTokenEnum.FemaleUserSignedUp
      );
      facebookAdMutate({
        eventName:
          userDetails?.gender === 'Male'
            ? 'Male User Signed Up'
            : 'Female User Signed Up',
      });
    }
    userMutation({ onboardingStatus: 'COMPLETED', isOnboarding: true });
    AnalyticsManager.sendAppEventToAdjust(
      AdjustEventTokenEnum.OnboardingCompleted
    );
  }, [checkAndRedirect, userDetails?.gender, userMutation, facebookAdMutate]);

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
  const onLoadVideo = (data: OnLoadData) => {
    setDuration(data.duration);
    setLoading(false);
  };
  const onPlaybackStatusUpdate = (status: OnProgressData) => {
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
            <VideoContent
              ref={videoRef}
              progressUpdateInterval={100}
              repeat={false}
              resizeMode={ResizeMode.COVER}
              source={{ uri: videoUrl ?? '' }}
              onEnd={onVideoEnd}
              onLoad={onLoadVideo}
              onLoadStart={() => setLoading(true)}
              onProgress={onPlaybackStatusUpdate}
            />
          </View>
        </View>
        <View style={[styles.bottomWrap, wrapperStyle]}>
          <StyledText style={styles.customizingText}>
            Customizing your meme experience
          </StyledText>
          <ProgressBar
            backgroundColor={colors.others.paleBlue}
            borderColor={colors.common.transparent}
            color={colors.primary.yaleBlue}
            progress={progress * 100}
            rememberProgress={false}
            variant="md"
          />
          {isAduser ? (
            <TouchableOpacity
              style={{
                backgroundColor: colors.primary.yaleBlue,
                padding: dimensions[4],
                borderRadius: borderRadii.full,
                alignSelf: 'flex-end',
              }}
              onPress={() => {
                videoRef.current?.pause();
                onVideoEnd();

                AnalyticsManager.logEvent({
                  eventType: EventEnum.OnboardingCompleted,
                  eventName: 'How it works - skip',
                  properties: {
                    onboarding_mode: userData?.flowName,
                    source:
                      welcomeData?.onboardingFlowInit === 'NEW'
                        ? 'ad'
                        : 'organic',
                  },
                });
              }}
            >
              <ArrowIcon color={colors.common.white} size={dimensions[5.5]} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </ScreenFrame>
  );
};

export default AppIntroVideoScreen;
