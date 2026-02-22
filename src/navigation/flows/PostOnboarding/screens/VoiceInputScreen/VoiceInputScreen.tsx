import type { Props } from './types';
import { VoiceInputWrapper } from '../../../Common';
import { useCallback, useEffect } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const VoiceInputScreen = ({ navigation, route }: Props) => {
  const { type, onSuccess } = route.params;

  const logEvent = useCallback(
    (eventName: string, properties?: Record<string, unknown>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.AISearchScreen,
        eventName,
        properties,
      });
    },
    []
  );

  const onNavigateNext = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      onSuccess?.();
    }
  }, [navigation, onSuccess]);

  const onClose = useCallback(() => {
    logEvent('Close');
    onNavigateNext();
  }, [onNavigateNext, logEvent]);

  useEffect(() => {
    logEvent('Appeared');
  }, [logEvent]);

  return (
    <VoiceInputWrapper
      flow={'profile'}
      type={type}
      onClose={onClose}
      onContinue={() => logEvent('Stop button')}
      onTapToSpeak={() => logEvent('Tap to Speak')}
      onError={(error) => {
        logEvent('Error Appeared', { error });
      }}
      onMicrophoneAccess={(granted) => {
        if (granted) {
          logEvent('Micrphone Access Granted');
        }
      }}
      onSuccess={() => {
        logEvent('Search Success - Appeared');
        onNavigateNext();
      }}
    />
  );
};

export default VoiceInputScreen;
