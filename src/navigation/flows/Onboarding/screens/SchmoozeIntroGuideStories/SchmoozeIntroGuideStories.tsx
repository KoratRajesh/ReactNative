import { StyleSheet, View } from 'react-native';
import { useCallback, useEffect, useRef } from 'react';
import { IntroGuideStoriesWrapper } from '@navigation/flows/Common';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import * as Haptics from 'expo-haptics';
import {
  AnalyticsManager,
  ContactsManager,
  EventEnum,
  LocationManager,
  NotificationManager,
} from '@managers';
import {
  useOnboardingFieldGuard,
  useSendFacebookEventMutation,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import { Props } from './types';
import { QueryKeyGenerator } from '@utils';
import { useFinishOnboardingHandler } from '../../providers';
import { useQueryClient } from '@providers';

const SchmoozeIntroGuideStories = ({ navigation, route }: Props) => {
  const { initial } = route.params;
  const queryClient = useQueryClient();

  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      matchWithGenders: data.matchWithGenders,
      gender: data.gender,
      firstName: data.firstName,
      dobTs: data.dobTs,
      datingIntentions: data.datingIntentions,
    }),
  });

  const { mutate: facebookAdMutate } = useSendFacebookEventMutation({});
  const { checkAndRedirect } = useOnboardingFieldGuard({
    screen: 'AppIntroVideo',
    navigateTo: (screen) => navigation.navigate(screen),
  });
  const { mutateAsync: userMutation } = useUserDetailsMutation({
    onSuccess: () => completeOnboarding(),
  });
  const finishOnboarding = useFinishOnboardingHandler();
  const { data: userData } = useUserDetailsQuery();
  const profileCompletionPercentage = userData?.profileCompletionPercentage;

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
  const onPressCloseOrSkip = useCallback(() => {
    // allowGoBackRef.current = true;
    onSubmit();
  }, [onSubmit]);

  const onPressNext = useCallback(() => {}, []);
  const onPressPrev = useCallback(() => {}, []);

  const allowGoBackRef = useRef(false);
  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (allowGoBackRef.current) {
        return;
      }
      e.preventDefault();
    });
    return unsubscribe;
  }, [navigation]);

  return (
    <View style={styles.wrapper}>
      <IntroGuideStoriesWrapper
        flow={'onboarding'}
        initial={initial}
        onPressCloseOrSkip={onPressCloseOrSkip}
        onPressNext={onPressNext}
        onPressPrev={onPressPrev}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
});

export default SchmoozeIntroGuideStories;
