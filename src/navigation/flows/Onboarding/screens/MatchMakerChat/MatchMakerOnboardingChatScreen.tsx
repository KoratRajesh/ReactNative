import { useCallback } from 'react';
import { Platform, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OnboardingFlowStackParamList } from '../../types';
import { StyleSheet } from 'react-native';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  useFetchInitData,
  useUserDetailsQuery,
  useWelcomeApiQuery,
} from '@hooks';
import { check, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { FlowName } from '@api/v1/auth/types';
import MatchMakerChatWrapper from '@navigation/flows/Common/ScreenWrappers/MatchMakerChatWrapper/MatchMakerChatWrapper';

type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'MatchMakerOnboardingChat'
>;

const MatchMakerOnboardingChatScreen = ({ navigation, route }: Props) => {
  const { type } = route.params ?? {};

  const { data: userData } = useUserDetailsQuery();
  const { data: welcomeData } = useWelcomeApiQuery();
  const { data: config } = useFetchInitData();

  const matchmakerTextVariant = config?.matchmakerTextVariant ?? 'A';
  const eventType =
    type === 'about_me'
      ? EventEnum.OnboardingTellMeAboutYou
      : EventEnum.OnboardingDescribeMatch;

  const logEvent = useCallback(
    async (eventName: string, properties?: Record<string, unknown>) => {
      const micPermission = Platform.OS === 'ios' ? PERMISSIONS.IOS.MICROPHONE : PERMISSIONS.ANDROID.RECORD_AUDIO;
      const permStatus = await check(micPermission);
      const value = permStatus === RESULTS.GRANTED ? 'granted' : permStatus;
      AnalyticsManager.logEvent({
        eventType,
        eventName,
        properties: {
          cta: type === 'about_me' ? 'talk_to_riya' : 'tap_to_speak',
          source: welcomeData?.onboardingFlowInit === 'NEW' ? 'ad' : 'organic',
          onboarding_mode: userData?.flowName,
          matchmaker_onboarding_variant:
            matchmakerTextVariant === 'B' ? 'call_and_chat' : 'only_call',
          cta_variant: matchmakerTextVariant,
          microphone_access_status: value,
          flow: 'chat',
          ...(properties ?? {}),
        },
      });
    },
    [
      matchmakerTextVariant,
      eventType,
      type,
      userData?.flowName,
      welcomeData?.onboardingFlowInit,
    ]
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

  const onSuccess = useCallback(
    (props?: Record<string, unknown>) => {
      logEvent('Completed', props);
      // if (props?.call_ended_by !== 'swipe_back') {
      if (type === 'about_me') {
        navigation.navigate('NotificationPermission', { showProgress: true });
      } else {
        if (userData?.flowName === FlowName.LOW_EFFORT) {
          navigation.navigate('AppIntroVideo');
        } else {
          navigation.navigate('SchmoozeIntro');
        }
      }
      // }
    },
    [logEvent, navigation, type, userData?.flowName]
  );

  return (
    <View style={styles.flex1}>
      <MatchMakerChatWrapper
        flow="onboarding"
        source={'Onboarding'}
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

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
});

export default MatchMakerOnboardingChatScreen;
