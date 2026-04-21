import { AnalyticsManager, EventEnum } from '@managers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useOracleCuratedForYouQuery,
  useUserDetailsQuery,
} from '@hooks';

import type { Props } from './types';
import { VoiceInputWrapper } from '../../../Common';

const VoiceInputScreen = ({ navigation, route }: Props) => {
  const { type, onSuccess, source, matchMakerSource } = route.params;

  const { data: oracleMatches } = useOracleCuratedForYouQuery({});
  const { data: availableItems } = useFetchAvailableItems({});
  const totalReveals = useMemo(() => {
    return availableItems?.itemsAvailable?.u1AiSearchReveal || 0;
  }, [availableItems]);

  const { data: config } = useFetchInitData();
  const matchmakerTextVariant = config?.matchmakerTextVariant ?? 'A';
  // const is_reset_done = oracleMatches?.anyAboutMeData ?? false;
  const matchMakerState = useMemo(() => {
    if (!oracleMatches) return 'both_not_started';
    const {
      anyAboutMeData,
      anyIdealMatchData,
      captureAboutMe,
      captureIdealMatch,
    } = oracleMatches;
    if (anyAboutMeData && captureAboutMe) {
      return 'about_me_started_not_finished';
    }
    if (anyIdealMatchData && captureIdealMatch) {
      return 'ideal_match_started_not_finished';
    }
    if (!anyIdealMatchData && captureIdealMatch) {
      return 'about_me_finished_ideal_match_not_started';
    }
    if (!captureAboutMe && !captureIdealMatch) {
      return 'both_done';
    }
    return 'both_not_started';
  }, [oracleMatches]);

  const { data: userData } = useUserDetailsQuery();

  const logEvent = useCallback(
    (eventName: string, properties?: Record<string, unknown>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchMakerCall,
        eventName,
        properties: {
          source, //<Nav Bar / Meme Card / Match Maker Widget></cta>
          flow: 'match_maker',
          is_ai_search_bought: totalReveals > 0,
          ai_search_balance: totalReveals,
          match_maker_state: matchMakerState,
          onboarding_mode: userData?.flowName,
          match_maker_source: matchMakerSource,
          matchmaker_onboarding_variant:
            matchmakerTextVariant === 'B' ? 'call_and_chat' : 'only_call',
          cta_variant: matchmakerTextVariant,
          // is_reset_done,
          // cta: <cta copy visible to the user>
          interview_type:
            type === 'about_me' ? 'Tell me about you' : 'Describe Match',
          ...(properties ?? {}),
        },
      });
    },
    [
      // is_reset_done,
      matchmakerTextVariant,
      matchMakerSource,
      source,
      totalReveals,
      matchMakerState,
      userData?.flowName,
      type,
    ]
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

  const onPressStopCall = useCallback(
    (props?: Record<string, unknown>) => {
      logEvent('Stop - Save Responses', props);
      const duration = Number(props?.call_duration);
      if (!isNaN(duration) && duration > 10) {
        primitiveStorage.set(MetaInfoStorageKeys.ShowCuratingProfiles, true);
      }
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

  const onSuccessCallback = useCallback(
    (props?: Record<string, unknown>) => {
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
      // variant={matchmakerTextVariant}
      onClose={onClose}
      onEndPress={onEndPress}
      onError={onError}
      onMicrophoneAccess={onMicrophoneAccess}
      onPressStopCall={onPressStopCall}
      onSelectLanguage={onSelectLanguage}
      onStopContinueCall={onStopContinueCall}
      onSuccess={onSuccessCallback}
      onPressChat={() => {
        navigation.navigate('MatchMakerProfileChat', {
          type,
          source,
          matchMakerSource: 'match_maker_widget',
        });
      }}
    />
  );
};

export default VoiceInputScreen;
