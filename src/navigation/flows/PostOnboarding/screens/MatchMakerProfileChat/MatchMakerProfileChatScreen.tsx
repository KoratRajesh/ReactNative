import { useCallback, useEffect, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { Props } from './types';
import MatchMakerChatWrapper from '@navigation/flows/Common/ScreenWrappers/MatchMakerChatWrapper/MatchMakerChatWrapper';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useOracleCuratedForYouQuery,
  useUserDetailsQuery,
} from '@hooks';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const MatchMakerProfileChatScreen = ({ navigation, route }: Props) => {
  const { type, source, onSuccess, matchMakerSource } = route.params;

  const { data: config } = useFetchInitData();
  const matchmakerTextVariant = config?.matchmakerTextVariant ?? 'A';

  const { data: availableItems } = useFetchAvailableItems({});
  const { data: curatedForYou } = useOracleCuratedForYouQuery({});
  const captureAboutMe = curatedForYou?.captureAboutMe ?? false;
  const captureIdealMatch = curatedForYou?.captureIdealMatch ?? false;
  const anyAboutMeData = curatedForYou?.anyAboutMeData ?? false;
  const anyIdealMatchData = curatedForYou?.anyIdealMatchData ?? false;
  // const is_reset_done = curatedForYou?.anyIdealMatchData ?? false;

  const totalReveals = useMemo(() => {
    return availableItems?.itemsAvailable?.u1AiSearchReveal || 0;
  }, [availableItems]);

  const reset_count = curatedForYou?.resetCount ?? 0;
  const matchMakerState = useMemo(() => {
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
  }, [anyAboutMeData, anyIdealMatchData, captureAboutMe, captureIdealMatch]);

  const { data: userData } = useUserDetailsQuery();
  const logEvent = useCallback(
    async (eventName: string, properties?: Record<string, unknown>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchMakerChat,
        eventName,
        properties: {
          cta: type === 'about_me' ? 'talk_to_riya' : 'tap_to_speak',
          source,
          matchmaker_onboarding_variant:
            matchmakerTextVariant === 'B' ? 'call_and_chat' : 'only_call',
          cta_variant: matchmakerTextVariant,
          flow: 'chat',
          is_ai_search_bought: totalReveals > 0,
          ai_search_balance: totalReveals,
          interview_type:
            type === 'about_me' ? 'Tell me about you' : 'Describe Match',
          match_maker_state: matchMakerState,
          onboarding_mode: userData?.flowName,
          match_maker_source: matchMakerSource,
          reset_count,
          ...(properties ?? {}),
        },
      });
    },
    [
      reset_count,
      matchMakerSource,
      matchMakerState,
      matchmakerTextVariant,
      source,
      totalReveals,
      type,
      userData?.flowName,
    ]
  );

  const screenOpenEventRef = useRef(false);
  useEffect(() => {
    if (screenOpenEventRef.current) return;
    logEvent('Chatroom Opened');
    screenOpenEventRef.current = true;
  }, [logEvent]);

  const onEndPress = useCallback(
    (properties?: Record<string, unknown>) => {
      logEvent('Close Button', properties);
    },
    [logEvent]
  );

  const onError = useCallback(
    (error: string) => {
      logEvent('Error Appeared', { error });
    },
    [logEvent]
  );

  const onPressStopChat = useCallback(
    (props?: Record<string, unknown>) => {
      logEvent('Close - Save Responses', props);
      const chatCount = Number(props?.chat_count);
      if (!isNaN(chatCount) && chatCount > 2) {
        primitiveStorage.set(MetaInfoStorageKeys.ShowCuratingProfiles, true);
      }
    },
    [logEvent]
  );

  const onStopContinueChat = useCallback(
    (props?: Record<string, unknown>) => {
      logEvent('Close - Continue Chat', props);
    },
    [logEvent]
  );

  const onFirstMessage = useCallback(() => {
    logEvent('Chat Started', {});
  }, [logEvent]);

  const onSuccessCallback = useCallback(
    (props?: Record<string, unknown>) => {
      logEvent('Chat Completed', props);
      // if (props?.call_ended_by !== 'swipe_back') {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
      onSuccess?.();
      // }
    },
    [logEvent, navigation, onSuccess]
  );
  return (
    <View style={{ flex: 1 }}>
      <MatchMakerChatWrapper
        flow="matchmaker_tab"
        source={source}
        type={type}
        onEndPress={onEndPress}
        onError={onError}
        onFirstMessage={onFirstMessage}
        onPressStopChat={onPressStopChat}
        onStopContinueChat={onStopContinueChat}
        onSuccess={onSuccessCallback}
      />
    </View>
  );
};

export default MatchMakerProfileChatScreen;
