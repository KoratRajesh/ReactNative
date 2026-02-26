import { AnalyticsManager, EventEnum } from '@managers';
import { StyleSheet, View } from 'react-native';

import { FlowName } from '@api/v1/auth/types';
import type { Props } from './types';
import { VoiceInputWrapper } from '../../../Common';
import { useCallback, useEffect } from 'react';
import {
  useFetchInitData,
  useInitDataMutation,
  useUserDetailsQuery,
} from '@hooks';

const VoiceInputScreen = ({ navigation, route }: Props) => {
  const { type } = route.params;
  const { data: userData } = useUserDetailsQuery();

  const { mutate: initData } = useInitDataMutation();
  const { data: config } = useFetchInitData();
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
        navigation.navigate('SchmoozeIntro');
      }
    }
  }, [navigation, type, userData?.flowName]);

  const eventType =
    type === 'about_me'
      ? EventEnum.OnboardingTellMeAboutYou
      : EventEnum.OnboardingDescribeMatch;

  const logEvent = useCallback(
    (eventName: string, properties?: Record<string, unknown>) => {
      AnalyticsManager.logEvent({
        eventType,
        eventName,
        properties,
      });
    },
    [eventType]
  );

  const onSkipPress = useCallback(() => {
    logEvent('Skip Button');
    onNavigateNext();
  }, [onNavigateNext, logEvent]);

  return (
    <View style={styles.flex1}>
      <VoiceInputWrapper
        flow={'onboarding'}
        isResume={false}
        type={type}
        onClose={onSkipPress}
        onContinueButtonPress={() => logEvent('Continue button')}
        onIntroFinished={() => logEvent('Appeared')}
        onSelectLanguage={() => logEvent('Select Language')}
        onTapToSpeak={() => logEvent('Tap to Speak')}
        onContinue={(props) => {
          logEvent('Stop button', props);
        }}
        onError={(error) => {
          logEvent('Error Appeared', { error });
        }}
        onMicrophoneAccess={(granted) => {
          if (granted) {
            logEvent('Micrphone Access Granted');
          }
        }}
        onSuccess={(props) => {
          logEvent('Completed', props);
          onNavigateNext();
        }}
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
