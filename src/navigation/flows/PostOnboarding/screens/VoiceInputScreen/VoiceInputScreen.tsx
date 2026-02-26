import { AnalyticsManager, EventEnum } from '@managers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useCallback, useMemo } from 'react';
import { useFetchAvailableItems, useOracleCuratedForYouQuery } from '@hooks';

import type { Props } from './types';
import { VoiceInputWrapper } from '../../../Common';

const VoiceInputScreen = ({ navigation, route }: Props) => {
  const { type, onSuccess } = route.params;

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
          flow: 'match_maker',
          is_ai_search_bought: totalReveals > 0,
          ai_search_balance: totalReveals,
          question:
            type === 'about_me' ? 'Tell me about you' : 'Describe Match',
          // source: 'AI Search',
          // call_ended_by_user: yes / no
          ...(properties ?? {}),
        },
      });
    },
    [totalReveals, type]
  );

  const onNavigateNext = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      onSuccess?.();
    }
  }, [navigation, onSuccess]);

  const onClose = useCallback(() => {
    logEvent('Back button');
    onNavigateNext();
  }, [onNavigateNext, logEvent]);

  return (
    <VoiceInputWrapper
      startAutomatically
      flow={'profile'}
      isResume={oracleMatches?.state !== 'NO_DATA'}
      type={type}
      onClose={onClose}
      onContinue={(props) => logEvent('Stop button', props)}
      onContinueButtonPress={() => logEvent('Continue button')}
      onIntroFinished={() => logEvent('Appeared')}
      onError={(error) => {
        logEvent('Error Appeared', { error });
      }}
      onMicrophoneAccess={(granted) => {
        if (granted) {
          logEvent('Micrphone Access Granted');
        }
      }}
      onSuccess={(props) => {
        primitiveStorage.set(MetaInfoStorageKeys.ShowCuratingProfiles, true);
        logEvent('Success Appeared', props);
        onNavigateNext();
      }}
    />
  );
};

export default VoiceInputScreen;
