import type { Props } from './types';
import { VoiceInputWrapper } from '../../../Common';
import { useCallback, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { AnalyticsManager, EventEnum } from '@managers';

const VoiceInputScreen = ({ navigation, route }: Props) => {
  const { type } = route.params;
  const onNavigateNext = useCallback(() => {
    if (type === 'about_me') {
      navigation.navigate('NotificationPermission', { showProgress: true });
    } else {
      navigation.navigate('AppIntroVideo');
    }
  }, [navigation, type]);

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

  useEffect(() => {
    logEvent('Appeared');
  }, [logEvent]);

  return (
    <View style={styles.flex1}>
      <VoiceInputWrapper
        flow={'onboarding'}
        type={type}
        onClose={onSkipPress}
        onContinue={() => logEvent('Continue button')}
        onSelectLanguage={() => logEvent('Select Language')}
        onSuccess={onNavigateNext}
        onTapToSpeak={() => logEvent('Tap to Speak')}
        onError={(error) => {
          logEvent('Error Appeared', { error });
        }}
        onMicrophoneAccess={(granted) => {
          if (granted) {
            logEvent('Micrphone Access Granted');
          }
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
