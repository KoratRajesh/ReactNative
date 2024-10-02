import { AnalyticsManager, EventEnum } from '@managers';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import {
  AskCupidMenuOption,
  CopyMenuOption,
  DeleteMenuOption,
  ReactionContent,
  ReplyMenuOption,
  ReportMenuOption,
} from './components';
import { Bubble, BubbleContent } from '../../components';
import { Dimensions, Pressable, View } from 'react-native';
import { Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import Clipboard from '@react-native-clipboard/clipboard';
import CommunityBubble from '../CommunityChat/components/CommunityBubble/CommunityBubble';
import FastImage from 'react-native-fast-image';
import type { Props } from './types';
import type { Reaction } from '@types';
import { convertBase100ToHex } from '@utils';
import styles from './styles';
import { useCallback } from 'react';
import { useUserDetailsQuery } from '@hooks';

const SelectedChatMessageScreen = ({ navigation, route }: Props) => {
  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });
  const {
    chatRoomId,
    message,
    otherUserName,
    coordinates,
    isAIBotChatroom,
    onPressFeedback,
    onReportProfile,
    isCommunityChat,
  } = route.params;

  const isSentBySelf = message.senderId === userId;
  const senderName = isSentBySelf ? '' : otherUserName;
  const messageWrapperStyle = {
    top: coordinates.pageY,
    left: coordinates.pageX,
  };

  const dismissScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);
  const TIME_COLOR = '#a1b565';
  const givenDate = new Date(message.createdAt);
  let hour: string | number = givenDate.getHours();
  hour = hour < 10 ? `0${hour}` : hour % 12;

  let minute: string | number = givenDate.getMinutes();
  minute = minute < 10 ? `0${minute}` : minute;
  const time =
    `${hour}:${minute}` + (givenDate.getHours() > 12 ? ' pm' : ' am');

  let isLikedMessage = false;
  let reactionId: Reaction['reactionId'] | null = null;
  console.log(reactionId);
  if (!isSentBySelf) {
    message.reactions.forEach((reaction) => {
      isLikedMessage = reaction.sender === userId;
      if (isLikedMessage) {
        reactionId = reaction.reactionId;
      }
    });
  }

  const askCupid = () => {
    dismissScreen();
  };

  const copyMessage = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.AIChatScreen,
      eventName: 'Message Selected : Copy Option',
    });
    if (typeof message.content === 'string')
      Clipboard.setString(message.content);
    dismissScreen();
  };

  const reportResponse = () => {
    if (onPressFeedback) {
      navigation.goBack();
      onPressFeedback();
    }
  };

  const screenHeight = Dimensions.get('screen').height;
  const menuStyle = useAnimatedStyle(() => {
    const isInsideTopArea = coordinates.pageY < screenHeight * 0.3;

    return {
      bottom: !isInsideTopArea ? '100%' : undefined,
      right: isSentBySelf ? 0 : undefined,
      top: isInsideTopArea ? '100%' : undefined,
      transform: [{ translateY: dimensions[2] * (isInsideTopArea ? 1 : -1) }],
      position: 'absolute',
      gap: 12,
      flexDirection: 'column',
    };
  });

  const onPressReport = useCallback(() => {
    if (!onReportProfile) return;
    dismissScreen();
    onReportProfile(message.messageId);
  }, [dismissScreen, message.messageId, onReportProfile]);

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
        {isCommunityChat ? (
          <CommunityBubble
            isVerified
            isSentBySelf={isSentBySelf}
            type={message.type}
            userPhoto={message.senderMeta?.profilePhoto ?? ''}
            username={message.senderMeta?.handle ?? ''}
          >
            <BubbleContent
              message={message}
              otherUserName={otherUserName}
              selfId={userId}
              onGenerateLinkPreview={() => {}}
              onPressPOVReply={() => {}}
              onPressReply={() => {}}
            />

            {message.type === 'media' || message.type === 'mediaReply' ? (
              <View
                style={{
                  padding: 4,
                  position: 'absolute',
                  bottom: 12,
                  right: 12,
                  borderRadius: 20,
                  backgroundColor:
                    colors.common.black + convertBase100ToHex(40),
                }}
              >
                <StyledText
                  variant="c1-m"
                  style={{
                    color: colors.common.white,
                  }}
                >
                  {time}
                </StyledText>
              </View>
            ) : null}
            {message.type !== 'media' && message.type !== 'mediaReply' ? (
              <StyledText
                variant="c1-m"
                style={{
                  color:
                    message.senderId !== userId
                      ? TIME_COLOR
                      : colors.typography.tDisabled,
                  marginTop: 4,
                  alignSelf: 'flex-end',
                }}
              >
                {time}
              </StyledText>
            ) : null}
            {message.type === 'clickableLink' ? (
              <View
                style={{ flex: 1, overflow: 'visible', gap: dimensions[2] }}
              >
                <View
                  style={{
                    width: '100%',
                    height: 1,
                    marginVertical: 4,
                    backgroundColor:
                      userId === message.senderId
                        ? colors.typography.tDisabled
                        : colors.greenShades.matchRecCard,
                  }}
                />
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'center',
                    gap: dimensions[1],
                    alignItems: 'center',
                  }}
                >
                  <FastImage
                    resizeMode="contain"
                    source={require('@images/chat-screen/linkIcon.webp')}
                    style={{
                      height: dimensions[3],
                      width: dimensions[3],
                    }}
                  />
                  <Pressable
                    onPress={() => {
                      navigation.navigate('WebView', {
                        url: message.meta.linkUrl,
                        successUrl: message.meta.successUrl,
                      });
                    }}
                  >
                    <StyledText
                      style={{
                        color: colors.primary.yaleBlue,
                      }}
                    >
                      {message.meta.linkText}
                    </StyledText>
                  </Pressable>
                </View>
              </View>
            ) : null}
          </CommunityBubble>
        ) : (
          <Bubble isSentBySelf={isSentBySelf} type={message.type}>
            <BubbleContent
              message={message}
              otherUserName={otherUserName}
              selfId={userId}
              onGenerateLinkPreview={() => {}}
              onPressPOVReply={() => {}}
              onPressReply={() => {}}
            />
            <StyledText
              variant="c1-m"
              style={{
                color:
                  message.senderId !== userId
                    ? TIME_COLOR
                    : colors.typography.tDisabled,
                marginTop: 4,
                alignSelf: 'flex-end',
              }}
            >
              {time}
            </StyledText>
            {message.type === 'clickableLink' ? (
              <View
                style={{ flex: 1, overflow: 'visible', gap: dimensions[2] }}
              >
                <View
                  style={{
                    width: '100%',
                    height: 1,
                    marginVertical: 4,
                    backgroundColor:
                      userId === message.senderId
                        ? colors.typography.tDisabled
                        : colors.greenShades.matchRecCard,
                  }}
                />
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'center',
                    gap: dimensions[1],
                    alignItems: 'center',
                  }}
                >
                  <FastImage
                    resizeMode="contain"
                    source={require('@images/chat-screen/linkIcon.webp')}
                    style={{
                      height: dimensions[3],
                      width: dimensions[3],
                    }}
                  />
                  <Pressable
                    onPress={() => {
                      navigation.navigate('WebView', {
                        url: message.meta.linkUrl,
                        successUrl: message.meta.successUrl,
                      });
                    }}
                  >
                    <StyledText
                      style={{
                        color: colors.primary.yaleBlue,
                      }}
                    >
                      {message.meta.linkText}
                    </StyledText>
                  </Pressable>
                </View>
              </View>
            ) : null}
          </Bubble>
        )}

        {isAIBotChatroom ? (
          <Animated.View style={[styles.menu, menuStyle]}>
            <AskCupidMenuOption
              message={message}
              messageSenderName={senderName}
              onPressReply={askCupid}
            />
            <View style={styles.divider} />

            <CopyMenuOption onPressCopy={copyMessage} />
            <View style={styles.divider} />
            <Show when={!isSentBySelf}>
              <ReportMenuOption label="Report" onPressReport={reportResponse} />
            </Show>
          </Animated.View>
        ) : (
          <Animated.View style={menuStyle}>
            {!isSentBySelf ? (
              <ReactionContent
                chatroomId={chatRoomId}
                isCommunityMessage={isCommunityChat}
                messageId={message.messageId}
                onSendReaction={() => {
                  navigation.goBack();
                }}
              />
            ) : null}
            <View style={styles.menu}>
              <Show when={isSentBySelf}>
                <DeleteMenuOption
                  chatRoomId={chatRoomId}
                  messageId={message.messageId}
                  isNotSent={
                    message.sendStatus === 'failed' ||
                    message.sendStatus === 'sending'
                  }
                  onDelete={() => {
                    // AnalyticsManager.logEvent({
                    //   eventType: EventEnum.Chatroom,
                    //   eventName: 'Message Selected : Delete Option',
                    //   properties: {
                    //     chatroomId: chatRoomId,
                    //     messageId: message.messageId,
                    //     senderId: message.senderId,
                    //     isSentBySelf,
                    //   },
                    // });
                    dismissScreen();
                  }}
                />
              </Show>
              <Show when={message.senderId !== 18868}>
                <>
                  <View style={styles.divider} />
                  <ReplyMenuOption
                    isCommunityChat={isCommunityChat ?? false}
                    message={message}
                    messageSenderName={senderName}
                    onReply={() => {
                      // AnalyticsManager.logEvent({
                      //   eventType: EventEnum.Chatroom,
                      //   eventName: 'Message Selected : Reply Option',
                      //   properties: {
                      //     chatroomId: chatRoomId,
                      //     messageId: message.messageId,
                      //     senderId: message.senderId,
                      //     isSentBySelf,
                      //   },
                      // });
                      dismissScreen();
                    }}
                  />
                  <View style={styles.divider} />
                  <Show when={!isSentBySelf}>
                    <ReportMenuOption
                      label={isCommunityChat ? 'Report' : 'Report & unmatch'}
                      onPressReport={() => {
                        // AnalyticsManager.logEvent({
                        //   eventType: EventEnum.Chatroom,
                        //   eventName: 'Message Selected : Report Option',
                        //   properties: {
                        //     chatroomId: chatRoomId,
                        //     messageId: message.messageId,
                        //     senderId: message.senderId,
                        //     isSentBySelf,
                        //   },
                        // });
                        onPressReport();
                      }}
                    />
                  </Show>
                </>
              </Show>
            </View>
          </Animated.View>
        )}
      </View>
    </Pressable>
  );
};

export default SelectedChatMessageScreen;
