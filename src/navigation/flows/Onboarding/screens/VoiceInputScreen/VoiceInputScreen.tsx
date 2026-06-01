import { AnalyticsManager, EventEnum } from '@managers';
import { StyleSheet, View } from 'react-native';

import { FlowName } from '@api/v1/auth/types';
import type { Props } from './types';
import { VoiceInputWrapper } from '../../../Common';
import { useCallback, useEffect, useRef } from 'react';
import {
  useFetchInitData,
  useInitDataMutation,
  useUserDetailsQuery,
  useWelcomeApiQuery,
} from '@hooks';

const VoiceInputScreen = ({ navigation, route }: Props) => {
  const { type } = route.params;
  const { data: userData } = useUserDetailsQuery();
  const { mutate: initData } = useInitDataMutation();
  const { data: config } = useFetchInitData();
  const matchmakerTextVariant = config?.matchmakerTextVariant ?? 'A';
  useEffect(() => {
    const onboardingAboutMeOpened =
      config?.userAppConfig?.onboardingAboutMeOpened ?? false;
    const onboardingIdealMatchOpened =
      config?.userAppConfig?.onboardingIdealMatchOpened ?? false;

    if (type === 'about_me' && !onboardingAboutMeOpened) {
      initData({ onboardingAboutMeOpened: true });
    } else if (type === 'ideal_match' && !onboardingIdealMatchOpened) {
      initData({ onboardingIdealMatchOpened: true });
    }
  }, [
    config?.userAppConfig?.onboardingAboutMeOpened,
    config?.userAppConfig?.onboardingIdealMatchOpened,
    initData,
    type,
  ]);

  const onNavigateNext = useCallback(() => {
    if (type === 'about_me') {
      navigation.navigate('NotificationPermission', { showProgress: true });
    } else {
      if (userData?.flowName === FlowName.LOW_EFFORT) {
        navigation.navigate('AppIntroVideo');
      } else {
        navigation.navigate('SchmoozeIntroGuide');
      }
    }
  }, [navigation, type, userData?.flowName]);

  const { data: welcomeData } = useWelcomeApiQuery();
  const eventType =
    type === 'about_me'
      ? EventEnum.OnboardingTellMeAboutYou
      : EventEnum.OnboardingDescribeMatch;

  const logEvent = useCallback(
    (eventName: string, properties?: Record<string, unknown>) => {
      AnalyticsManager.logEvent({
        eventType,
        eventName,
        properties: {
          cta: type === 'about_me' ? 'talk_to_riya' : 'tap_to_speak',
          source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
          onboarding_mode: userData?.flowName,
          matchmaker_onboarding_variant:
            matchmakerTextVariant === 'B' ? 'call_and_chat' : 'only_call',
          cta_variant: matchmakerTextVariant,
          flow: 'call',
          ...(properties ?? {}),
        },
      });
    },
    [
      matchmakerTextVariant,
      eventType,
      type,
      userData?.flowName,
      welcomeData?.onboardingFlowInit,
    ]
  );

  const screenOpenEventRef = useRef(false);
  useEffect(() => {
    if (screenOpenEventRef.current) return;
    logEvent('Appeared');
    screenOpenEventRef.current = true;
  }, [logEvent]);

  const onSkipPress = useCallback(() => {
    logEvent('Skip Button');
    onNavigateNext();
  }, [onNavigateNext, logEvent]);

  const onSelectLanguage = useCallback(() => {
    logEvent('Select Language');
  }, [logEvent]);

  const onTapToSpeak = useCallback(
    (props?: Record<string, unknown>) => {
      if (matchmakerTextVariant === 'A') {
        logEvent('Tap to Speak', props);
      }
    },
    [logEvent, matchmakerTextVariant]
  );

  const onPressStopCall = useCallback(
    (props?: Record<string, unknown>) => {
      logEvent('Stop - Save Responses', props);
    },
    [logEvent]
  );

  const onEndPress = useCallback(
    (props?: Record<string, unknown>) => {
      logEvent('Stop button', props);
    },
    [logEvent]
  );

  const onStopContinueCall = useCallback(
    (props?: Record<string, unknown>) => {
      logEvent('Stop - Continue Call', props);
    },
    [logEvent]
  );

  const onError = useCallback(
    (error: string) => {
      logEvent('Error Appeared', { error });
    },
    [logEvent]
  );

  const onMicrophoneAccess = useCallback(
    (granted: boolean) => {
      if (granted) {
        logEvent('Micrphone Access Granted');
      }
    },
    [logEvent]
  );

  const onTalkToRiyaPress = useCallback(
    (props?: Record<string, unknown>) => {
      logEvent('CTA Clicked', props);
    },
    [logEvent]
  );

  const onPressChat = useCallback(
    (props?: Record<string, unknown>) => {
      logEvent('CTA Clicked', props);
      navigation.navigate('MatchMakerOnboardingChat', {
        type,
      });
    },
    [logEvent, navigation, type]
  );

  const onSuccess = useCallback(
    (props?: Record<string, unknown>) => {
      logEvent('Completed', props);
      if (props?.call_ended_by !== 'swipe_back') {
        onNavigateNext();
      }
    },
    [logEvent, onNavigateNext]
  );

  return (
    <View style={styles.flex1}>
      <VoiceInputWrapper
        flow={'onboarding'}
        isResume={false}
        type={type}
        // variant={matchmakerTextVariant}
        onClose={onSkipPress}
        onEndPress={onEndPress}
        onError={onError}
        onMicrophoneAccess={onMicrophoneAccess}
        onPressChat={onPressChat}
        onPressStopCall={onPressStopCall}
        onSelectLanguage={onSelectLanguage}
        onStopContinueCall={onStopContinueCall}
        onSuccess={onSuccess}
        onTalkToRiyaPress={onTalkToRiyaPress}
        onTapToSpeak={onTapToSpeak}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
});

export default VoiceInputScreen;
