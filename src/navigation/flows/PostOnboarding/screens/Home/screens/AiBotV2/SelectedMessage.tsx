import { CopyIcon, ReportIcon, StyledText } from '@components';
import CrossCircle from '@components/oasis/Icon/CrossCircle';
import MagicWand from '@components/oasis/Icon/MagicWand';
import {
  LeftAngleTriangle2,
  RightAngleTriangle,
} from '@components/shapes/Triangle/Triangle';
import { borderRadii, colors, dimensions } from '@foundation';
import AnalyticsManager from '@managers/AnalyticsManager';
import { EventEnum } from '@managers/types';
import firestore from '@react-native-firebase/firestore';
import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Crypto from 'expo-crypto';
import { useCallback } from 'react';
import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import { EventRegister } from 'react-native-event-listeners';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import Toast from 'react-native-toast-message';
import { styles as sharedStyles } from './styles';
import { AIBotV2StackParamList } from './types';
import { categorizeTimeDifference } from './utils';
const WINDOW_WIDTH = Dimensions.get('window').width;
const MODAL_BACKGROUND_COLOR = 'rgba(0, 0, 0, 0.5)';

type Props = {
  navigation: NativeStackNavigationProp<AIBotV2StackParamList>;
  route: RouteProp<AIBotV2StackParamList, 'SelectedMessage'>;
};

const SelectedMessage = ({ navigation, route }: Props) => {
  const {
    message,
    coordinates,
    isSentBySelf,
    width,
    reply,
    chatroomId,
    personaId,
    abVariant,
  } = route.params;

  const screenHeight = Dimensions.get('screen').height;

  // Position the message exactly where it was on the screen
  const messageWrapperStyle = {
    top: coordinates.pageY,
    left: isSentBySelf ? undefined : coordinates.pageX,
    right: isSentBySelf ? WINDOW_WIDTH - coordinates.pageX - width : undefined,
  };

  const dismissScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const copyMessage = useCallback(() => {
    dismissScreen();
    setTimeout(() => {
      EventRegister.emit('COPY_MESSAGE', message);
    }, 1000);
  }, [dismissScreen, message]);

  const reportMessage = useCallback(() => {
    Toast.show({
      type: 'successToast',
      text1: 'This message has been reported!',
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.AIBotV2,
      eventName: 'Report Message',
      properties: {
        //bot_language: selected language for the bot"
        message_id: message.messageId,
        message_type: message.type,
        is_bot_message: !isSentBySelf,
        chatroom_id: chatroomId,
        text: message.content.text,
        persona_id: personaId,
        screen_ab_exp_name: 'ai_companion_monetisation_experiment',
        screen_ab_exp_variant: abVariant,
        screen_ab_platform: 'Growthbook',
      },
    });
    dismissScreen();
  }, [
    message.messageId,
    message.type,
    message.content.text,
    isSentBySelf,
    chatroomId,
    personaId,
    abVariant,
    dismissScreen,
  ]);
  const replyToMessage = useCallback(() => {
    reply(message);
    dismissScreen();
  }, [dismissScreen, message, reply]);
  const clearAllChats = useCallback(async () => {
    await firestore()
      .collection('ai-companion_chatrooms')
      .doc(chatroomId)
      .update({
        current_conversation_id: Crypto.randomUUID(),
        last_message_details: null,
      });
    dismissScreen();
    AnalyticsManager.logEvent({
      eventType: EventEnum.AIBotV2,
      eventName: 'Clear All Chats',
      properties: {
        chatroom_id: chatroomId ?? '',
        personaId: personaId ?? '',
        screen_ab_exp_name: 'ai_companion_monetisation_experiment',
        screen_ab_exp_variant: abVariant,
        screen_ab_platform: 'Growthbook',
      },
    });
  }, [abVariant, chatroomId, dismissScreen, personaId]);
  const menuStyle = useAnimatedStyle(() => {
    const isInsideTopArea = coordinates.pageY < screenHeight * 0.4;

    return {
      bottom: !isInsideTopArea ? '100%' : undefined,
      right: isSentBySelf ? 0 : undefined,
      top: isInsideTopArea ? '100%' : undefined,
      transform: [{ translateY: dimensions[2] * (isInsideTopArea ? 1 : -1) }],
      position: 'absolute',
      justifyContent: isInsideTopArea ? 'flex-start' : 'flex-end',
      gap: 8,
    };
  });

  const renderBotMessage = () => (
    <View style={sharedStyles.selectedMessageRow}>
      <View style={sharedStyles.botTrianglePosition}>
        <LeftAngleTriangle2 size={dimensions[3.5]} />
      </View>
      <View style={sharedStyles.botMessageBubbleContainer}>
        <StyledText variant="b2-m">{message.content?.text}</StyledText>
        <View style={sharedStyles.messageTimeWrapper}>
          <StyledText style={sharedStyles.messageTimeText} variant="c1-m">
            {categorizeTimeDifference(message.createdAt)}
          </StyledText>
        </View>
      </View>
    </View>
  );

  const renderUserMessage = () => (
    <View style={sharedStyles.selectedMessageRow}>
      <View style={sharedStyles.userTrianglePosition}>
        <RightAngleTriangle
          color={colors.background.white}
          size={dimensions[3]}
        />
      </View>
      <View style={sharedStyles.userMessageBubbleContainer}>
        {message.type === 'reply' && (
          <View style={sharedStyles.selectedMessageReplyPreview}>
            <StyledText
              numberOfLines={2}
              style={sharedStyles.selectedMessageReplyText}
            >
              {message.meta?.reply?.originalMessage?.content?.text}
            </StyledText>
          </View>
        )}
        <StyledText variant="b2-m">{message.content?.text || ''}</StyledText>
        <View style={sharedStyles.messageTimeWrapper}>
          <StyledText style={sharedStyles.messageTimeText} variant="c1-m">
            {categorizeTimeDifference(message.createdAt)}
          </StyledText>
        </View>
      </View>
    </View>
  );

  return (
    <Pressable style={styles.wrapper} onPress={dismissScreen}>
      <View
        style={[
          styles.messageWrapper,
          isSentBySelf
            ? styles.selfUserMessageWrapper
            : styles.otherUserMessageWrapper,
          messageWrapperStyle,
        ]}
      >
        {isSentBySelf ? renderUserMessage() : renderBotMessage()}

        <Animated.View style={[styles.menu, menuStyle]}>
          <View style={sharedStyles.menuOptionsRow}>
            <Pressable style={styles.menuOption} onPress={replyToMessage}>
              <MagicWand
                fillColor={colors.primary.yaleBlue}
                strokeColor={colors.primary.yaleBlue}
              />
              <StyledText style={styles.menuText} variant="b2-m">
                Reply
              </StyledText>
            </Pressable>
            <View style={sharedStyles.menuDivider} />
            <Pressable style={styles.menuOption} onPress={copyMessage}>
              <CopyIcon color={colors.primary.yaleBlue} />
              <StyledText style={styles.menuText} variant="b2-m">
                Copy
              </StyledText>
            </Pressable>
          </View>
          <View style={styles.horizontalDivider} />
          {!isSentBySelf ? (
            <Pressable style={styles.menuOption} onPress={reportMessage}>
              <ReportIcon
                color={colors.semantics.cinnamonRed}
                size={dimensions[4]}
              />
              <StyledText
                style={[styles.menuText, sharedStyles.menuTextDanger]}
                variant="b2-m"
              >
                Report
              </StyledText>
            </Pressable>
          ) : (
            <Pressable style={styles.menuOption} onPress={clearAllChats}>
              <CrossCircle
                color={colors.semantics.cinnamonRed}
                size={dimensions[4]}
              />
              <StyledText
                style={[styles.menuText, sharedStyles.menuTextDanger]}
                variant="b2-m"
              >
                Clear all chats
              </StyledText>
            </Pressable>
          )}
        </Animated.View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  horizontalDivider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: 1,
    marginVertical: dimensions[1],
    width: '100%',
  },
  menu: {
    alignItems: 'center',
    backgroundColor: colors.background.white,
    borderRadius: borderRadii.md,
    elevation: 5,
    minWidth: WINDOW_WIDTH * 0.6,
    paddingVertical: dimensions[2],
    shadowColor: colors.typography.onyx,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  menuOption: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  menuText: {
    marginLeft: dimensions[2],
    textAlign: 'center',
  },
  messageWrapper: {
    position: 'absolute',
    zIndex: 100,
  },
  otherUserMessageWrapper: {
    alignItems: 'flex-start',
  },
  selfUserMessageWrapper: {
    alignItems: 'flex-end',
  },
  wrapper: {
    backgroundColor: MODAL_BACKGROUND_COLOR,
    flex: 1,
  },
});

export default SelectedMessage;
