import { useCallback } from 'react';
import { View } from 'react-native';
import { Props } from './types';
import MatchMakerChatWrapper from '@navigation/flows/Common/ScreenWrappers/MatchMakerChatWrapper/MatchMakerChatWrapper';
import { AnalyticsManager, EventEnum } from '@managers';
import { useFetchInitData } from '@hooks';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const MatchMakerProfileChatScreen = ({ navigation, route }: Props) => {
  const { type, source, onSuccess } = route.params;

  const { data: config } = useFetchInitData();
  const matchmakerTextVariant = config?.matchmakerTextVariant ?? 'A';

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
          flow: 'chat',
          ...(properties ?? {}),
        },
      });
    },
    [matchmakerTextVariant, source, type]
  );

  const onEndPress = useCallback(
    (properties?: Record<string, unknown>) => {
      logEvent('Chat : Close Button', properties);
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
      logEvent('Chat : Close - Save Responses', props);
    },
    [logEvent]
  );

  const onStopContinueChat = useCallback(
    (props?: Record<string, unknown>) => {
      logEvent('Chat : Close - Continue Chat', props);
    },
    [logEvent]
  );

  const onFirstMessage = useCallback(() => {
    logEvent('Chat Started', {});
  }, [logEvent]);

  const onSuccessCallback = useCallback(
    (props?: Record<string, unknown>) => {
      primitiveStorage.set(MetaInfoStorageKeys.ShowCuratingProfiles, true);
      logEvent('Completed', props);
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
