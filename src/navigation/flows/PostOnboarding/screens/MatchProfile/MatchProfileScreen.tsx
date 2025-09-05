import { BottomSheetProvider, ScreenFrame, StyledText } from '@components';
import { Card, Header } from './components';

import { ChatRoomIdProvider } from './providers';
import type { Props } from './types';
import { StackActions } from '@react-navigation/native';
import { TouchableOpacity, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import styles from './styles';
import { useCallback, useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useViewProfileMutation } from '@hooks';
import { BlurView } from 'expo-blur';
import AnimatedLottieView from 'lottie-react-native';
import MagicWand from '@components/oasis/Icon/MagicWand';
import { AnalyticsManager, EventEnum } from '@managers';
import { LOTTIE_URI } from '../ChatMessages/screens/NonCSChatMessagesList/components/Genie/constants';

const MatchProfileScreen = ({ navigation, route }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[5], bottom),
    paddingTop: Math.max(dimensions[14], top),
  };

  const matchChatRoomId = route.params.chatRoomId;
  const matchId = route.params.userId;
  const from = route.params.from;
  const chatIdeaCallback = route.params.chatIdeaCallback;
  const otherUserPronoun = route.params.otherUserPronoun;
  const { mutate } = useViewProfileMutation({});

  useEffect(() => {
    if (matchId)
      mutate({
        payload: {
          flow_name:
            from == 'schmoozedYou' ? 'SY_POST_MATCH_VIEW' : 'CHAT_PROFILE_VIEW',
          other_user_ids: [matchId],
        },
      });
  }, [from, matchId, mutate]);
  const navigateToPrevScreen = () => {
    if (from == 'schmoozedYou') {
      navigation.dispatch(StackActions.pop(2));
      return;
    }
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const onChatIdeaPress = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
    chatIdeaCallback?.();
    AnalyticsManager.logEvent({
      eventType: EventEnum.DATING_COACH_TOOLTIP,
      eventName: 'Clicked',
      properties: {
        source: 'u2_profile',
      },
    });
  }, [chatIdeaCallback, navigation]);

  useEffect(() => {
    if (typeof chatIdeaCallback === 'function') {
      AnalyticsManager.logEvent({
        eventType: EventEnum.DATING_COACH_TOOLTIP,
        eventName: 'Appeared',
        properties: {
          source: 'u2_profile',
        },
      });
    }
  }, [chatIdeaCallback]);
  return (
    <ChatRoomIdProvider chatRoomId={matchChatRoomId}>
      <BottomSheetProvider>
        <ScreenFrame screenName="Chat-Other user profile screen">
          <View style={[styles.wrapper, wrapperStyle]}>
            <Header onBackPress={navigateToPrevScreen} />
            <Card
              userId={matchId}
              paddingBottom={
                typeof chatIdeaCallback === 'function' ? 112 : undefined
              }
            />
          </View>
        </ScreenFrame>
      </BottomSheetProvider>
      {typeof chatIdeaCallback === 'function' && (
        <View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 112,
            padding: dimensions[5],
            paddingBottom: dimensions[5],
          }}
        >
          <BlurView
            experimentalBlurMethod="dimezisBlurView"
            tint="light"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
            }}
          />
          <TouchableOpacity
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              padding: dimensions[3],
              backgroundColor: colors.background.white,
              borderRadius: borderRadii.md,
            }}
            onPress={onChatIdeaPress}
          >
            <AnimatedLottieView
              autoPlay
              loop
              cacheComposition={false}
              source={{ uri: LOTTIE_URI }}
              style={{
                width: 40,
                height: 40,
              }}
            />
            <StyledText
              numberOfLines={2}
              variant="b1-m"
              style={{
                color: colors.primary.yaleBlue,
                maxWidth: '75%',
                marginLeft: dimensions[1],
              }}
            >
              Want chat idea’s based on {otherUserPronoun || ''} profile?
            </StyledText>

            <View
              style={{
                padding: dimensions[1],
                flex: 1,
                alignItems: 'flex-end',
              }}
            >
              <MagicWand
                showBackground
                fillColor={colors.background.white}
                strokeColor={colors.background.white}
              />
            </View>
          </TouchableOpacity>
        </View>
      )}
    </ChatRoomIdProvider>
  );
};

export default MatchProfileScreen;
