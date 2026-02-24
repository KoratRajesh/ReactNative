import { AnalyticsManager, EventEnum } from '@managers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useCallback, useEffect } from 'react';

import type { Props } from './types';
import { VoiceInputWrapper } from '../../../Common';
import { useOracleCuratedForYouQuery } from '@hooks';

const VoiceInputScreen = ({ navigation, route }: Props) => {
  const { type, onSuccess } = route.params;

  const { data: oracleMatches } = useOracleCuratedForYouQuery({});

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
      startAutomatically
      flow={'profile'}
      isResume={oracleMatches?.state !== 'NO_DATA'}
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
        primitiveStorage.set(MetaInfoStorageKeys.ShowCuratingProfiles, true);
        logEvent('Search Success - Appeared');
        onNavigateNext();
      }}
    />
  );
};

export default VoiceInputScreen;
