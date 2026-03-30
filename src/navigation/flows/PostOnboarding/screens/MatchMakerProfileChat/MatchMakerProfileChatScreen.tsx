import { useCallback } from 'react';
import { View } from 'react-native';
import { Props } from './types';
import MatchMakerChatWrapper from '@navigation/flows/Common/ScreenWrappers/MatchMakerChatWrapper/MatchMakerChatWrapper';
import { AnalyticsManager, EventEnum } from '@managers';
import { useFetchInitData } from '@hooks';

const MatchMakerProfileChatScreen = ({ navigation, route }: Props) => {
  const { type, source } = route.params;

  const { data: config } = useFetchInitData();
  const matchmakerTextVariant = config?.matchmakerTextVariant ?? 'A';

  const onClose = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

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
      logEvent('Stop - Save Responses', props);
    },
    [logEvent]
  );

  const onStopContinueChat = useCallback(
    (props?: Record<string, unknown>) => {
      logEvent('Stop - Continue Call', props);
    },
    [logEvent]
  );

  const onFirstMessage = useCallback(() => {
    logEvent('Chat Started', {});
  }, [logEvent]);

  const onSuccess = useCallback(
    (props?: Record<string, unknown>) => {
      logEvent('Completed', props);
      onClose();
      //     // if (navigation.canGoBack()) {
      //     //   navigation.goBack();
      //     // }
      // if (props?.call_ended_by !== 'swipe_back') {
      //   onNavigateNext();
      // }
    },
    [logEvent, onClose]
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
        onSuccess={onSuccess}
      />
    </View>
  );
};

export default MatchMakerProfileChatScreen;
