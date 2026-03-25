import { AnalyticsManager, EventEnum } from '@managers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFetchAvailableItems, useOracleCuratedForYouQuery } from '@hooks';

import type { Props } from './types';
import { VoiceInputWrapper } from '../../../Common';

const VoiceInputScreen = ({ navigation, route }: Props) => {
  const { type, onSuccess, source } = route.params;

  const { data: oracleMatches } = useOracleCuratedForYouQuery({});
  const { data: availableItems } = useFetchAvailableItems({});
  const totalReveals = useMemo(() => {
    return availableItems?.itemsAvailable?.u1AiSearchReveal || 0;
  }, [availableItems]);

  const logEvent = useCallback(
    (eventName: string, properties?: Record<string, unknown>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchMakerCall,
        eventName,
        properties: {
          source,
          flow: 'match_maker',
          is_ai_search_bought: totalReveals > 0,
          ai_search_balance: totalReveals,
          interview_type:
            type === 'about_me' ? 'Tell me about you' : 'Describe Match',
          ...(properties ?? {}),
        },
      });
    },
    [source, totalReveals, type]
  );

  const onNavigateNext = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const onClose = useCallback(
    (props?: Record<string, unknown>) => {
      logEvent('Back button', props);
      onNavigateNext();
    },
    [onNavigateNext, logEvent]
  );

  const screenOpenEventRef = useRef(false);
  useEffect(() => {
    if (screenOpenEventRef.current) return;
    logEvent('Appeared');
    screenOpenEventRef.current = true;
  }, [logEvent]);

  const onSelectLanguage = useCallback(() => {
    logEvent('Select Language');
  }, [logEvent]);

  // const onTapToSpeak = useCallback(
  //   (props?: Record<string, unknown>) => {
  //     logEvent('Tap to Speak', props);
  //   },
  //   [logEvent]
  // );

  const onContinue = useCallback(
    (props?: Record<string, unknown>) => {
      logEvent('Stop button', props);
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

  const onSuccessCallback = useCallback(
    (props?: Record<string, unknown>) => {
      primitiveStorage.set(MetaInfoStorageKeys.ShowCuratingProfiles, true);
      onNavigateNext();
      onSuccess?.(props ?? {});
      logEvent('Completed', props);
    },
    [logEvent, onNavigateNext, onSuccess]
  );

  return (
    <VoiceInputWrapper
      startAutomatically
      flow={'profile'}
      isResume={oracleMatches?.state !== 'NO_DATA'}
      type={type}
      onClose={onClose}
      onContinue={onContinue}
      onError={onError}
      onMicrophoneAccess={onMicrophoneAccess}
      onSelectLanguage={onSelectLanguage}
      onSuccess={onSuccessCallback}
      onPressChat={() => {
        navigation.navigate('MatchMakerProfileChat', {
          type,
          source,
        });
      }}
    />
  );
};

export default VoiceInputScreen;
