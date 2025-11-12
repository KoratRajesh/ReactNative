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
import { AIBotV2StackParamList } from './types';
import { categorizeTimeDifference } from './utils';
const WINDOW_WIDTH = Dimensions.get('window').width;
const MODAL_BACKGROUND_COLOR = 'rgba(0, 0, 0, 0.5)';

type Props = {
  navigation: NativeStackNavigationProp<AIBotV2StackParamList>;
  route: RouteProp<AIBotV2StackParamList, 'SelectedMessage'>;
};

const SelectedMessage = ({ navigation, route }: Props) => {
  const { message, coordinates, isSentBySelf, width, reply, chatroomId } =
    route.params;
  console.log('>>chatroomId', chatroomId);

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
    AnalyticsManager.logEvent({
      eventType: EventEnum.AIBotV2,
      eventName: 'Report Message',
      properties: {
        message_id: message.messageId,
        message_type: message.type,
        is_bot_message: !isSentBySelf,
        chatroom_id: chatroomId,
        text: message.content.text,
      },
    });
    dismissScreen();
  }, [
    message.content?.text,
    message.messageId,
    message.type,
    isSentBySelf,
    chatroomId,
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
  }, [chatroomId, dismissScreen]);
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
    <View style={{ flexDirection: 'row' }}>
      <View
        style={{
          position: 'absolute',
          left: -8,
        }}
      >
        <LeftAngleTriangle2 size={dimensions[3.5]} />
      </View>
      <View
        style={{
          alignSelf: 'flex-start',
          borderColor: colors.background.greyish,
          borderRadius: borderRadii.md,
          borderTopLeftRadius: 0,
          borderWidth: 1,
          maxWidth: WINDOW_WIDTH * 0.8,
          padding: dimensions[3],
          backgroundColor: colors.background.greyish,
        }}
      >
        <StyledText variant="b2-m">{message.content?.text}</StyledText>
      </View>
    </View>
  );

  const renderUserMessage = () => (
    <View style={{ flexDirection: 'row' }}>
      <View
        style={{
          position: 'absolute',
          right: 8 * -1,
          zIndex: 1,
        }}
      >
        <RightAngleTriangle
          color={colors.background.white}
          size={dimensions[3]}
        />
      </View>
      <View
        style={{
          alignSelf: 'flex-start',
          borderColor: colors.background.greyish,
          borderRadius: borderRadii.md,
          borderTopRightRadius: 0,
          borderWidth: 1,
          maxWidth: WINDOW_WIDTH * 0.8,
          padding: dimensions[3],
          backgroundColor: colors.background.white,
        }}
      >
        {message.type === 'reply' && (
          <View
            style={{
              backgroundColor: colors.monoVariants.chillGrey_1,
              paddingHorizontal: dimensions[4],
              paddingVertical: dimensions[2],
              borderRadius: borderRadii.md,
              marginBottom: dimensions[4],
            }}
          >
            <StyledText
              numberOfLines={2}
              style={{ color: colors.typography.onyx }}
            >
              {message.meta?.reply?.originalMessage?.content?.text}
            </StyledText>
          </View>
        )}
        <StyledText variant="b2-m">{message.content?.text || ''}</StyledText>
        <View style={{ width: '100%' }}>
          <StyledText
            variant="c1-m"
            style={{
              color: colors.typography.greyText,
              textAlign: 'right',
              marginTop: dimensions[1],
            }}
          >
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
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Pressable style={styles.menuOption} onPress={replyToMessage}>
              <MagicWand
                fillColor={colors.primary.yaleBlue}
                strokeColor={colors.primary.yaleBlue}
              />
              <StyledText style={styles.menuText} variant="b2-m">
                Reply
              </StyledText>
            </Pressable>
            <View style={{ height: '100%', width: 1 }} />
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
                variant="b2-m"
                style={[
                  styles.menuText,
                  { color: colors.semantics.cinnamonRed },
                ]}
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
                variant="b2-m"
                style={[
                  styles.menuText,
                  { color: colors.semantics.cinnamonRed },
                ]}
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
