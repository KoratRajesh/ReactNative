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
import { Dimensions, Pressable, View } from 'react-native';
import { ReadIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import { BubbleContent } from '../../components';
import Clipboard from '@react-native-clipboard/clipboard';
import CommunityBubble from '../CommunityChat/components/CommunityBubble/CommunityBubble';
import FastImage from '@d11/react-native-fast-image';
import type { Props } from './types';
import type { Reaction } from '@types';
import styles from './styles';
import { useCallback, useMemo } from 'react';
import { useUserDetailsQuery } from '@hooks';
import { AIHelperCallbackEnum } from './components/ReportMenuOption/types';

const SelectedChatMessageScreen = ({ navigation, route }: Props) => {
  const { data = { userId: -1, isVerified: false } } = useUserDetailsQuery({
    select: (data) => ({
      userId: data.userId,
      isVerified: data.verificationState === 'VERIFIED',
    }),
    notifyOnChangeProps: ['data'],
  });
  const {
    chatRoomId,
    message,
    otherUserName,
    chatroomIdentifier,
    coordinates,
    isAIBotChatroom,
    onPressFeedback,
    onReportProfile,
    height,
    isCommunityChat,
    enableNewLongPressUi,
    _aiHelperCallback,
    readReceiptOption,
  } = route.params;
  const screenHeight = Dimensions.get('screen').height;
  const isInsideTopArea = coordinates.pageY < screenHeight * 0.3;
  const isSentBySelf = message.senderId === data.userId;
  const senderName = isSentBySelf ? '' : otherUserName;
  const messageWrapperStyle = {
    top:
      height > screenHeight * 0.75
        ? isInsideTopArea
          ? screenHeight * 0.3
          : screenHeight * 0.8
        : coordinates.pageY,
    ...(isSentBySelf
      ? { right: Dimensions.get('screen').width - coordinates.pageX - 150 }
      : { left: coordinates.pageX }),
  };

  console.log('pageY', coordinates.pageY);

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
  let reactionId: Reaction['reactionId'] | null = null; //eslint-disable-line
  if (!isSentBySelf) {
    message.reactions.forEach((reaction) => {
      isLikedMessage = reaction.sender === data.userId;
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
      flexDirection: 'column',
    };
  });

  const onPressReport = useCallback(() => {
    if (!onReportProfile) return;
    dismissScreen();
    onReportProfile(message.messageId);
  }, [dismissScreen, message.messageId, onReportProfile]);

  const commonComponent = () => {
    return (
      <>
        <BubbleContent
          message={message}
          otherUserName={otherUserName}
          selfId={data.userId}
          onGenerateLinkPreview={() => {}}
          onPressPOVReply={() => {}}
          onPressReply={() => {}}
        />

        {message.type !== 'media' && message.type !== 'mediaReply' ? (
          <StyledText
            variant="c1-m"
            style={{
              color:
                message.senderId !== data.userId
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
          <View style={{ flex: 1, overflow: 'visible', gap: dimensions[2] }}>
            <View
              style={{
                width: '100%',
                height: 1,
                marginVertical: 4,
                backgroundColor:
                  data.userId === message.senderId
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
      </>
    );
  };
  const aiHelperCallback = (type: AIHelperCallbackEnum) => {
    _aiHelperCallback?.(type, message.messageId);
    dismissScreen();
  };
  const CommunityChatView = useMemo(
    () => (
      <Animated.View style={menuStyle}>
        {!isSentBySelf ? (
          <ReactionContent
            chatroomId={chatRoomId}
            chatroomIdentifier={chatroomIdentifier}
            isCommunityMessage={!!isCommunityChat}
            messageId={message.messageId}
            reactions={message.reactions}
            onSendReaction={() => {
              navigation.goBack();
            }}
          />
        ) : null}
        <View style={styles.menuCommunity}>
          <Show when={message.senderId !== 18868}>
            <>
              {isCommunityChat ? (
                data.isVerified ? (
                  <View style={styles.divider} />
                ) : null
              ) : (
                <View style={styles.divider} />
              )}
              {isCommunityChat ? (
                data.isVerified ? (
                  <ReplyMenuOption
                    isCommunityChat={isCommunityChat ?? false}
                    message={message}
                    messageSenderName={senderName}
                    onReply={() => {
                      dismissScreen();
                    }}
                  />
                ) : null
              ) : (
                <ReplyMenuOption
                  isCommunityChat={isCommunityChat ?? false}
                  message={message}
                  messageSenderName={senderName}
                  onReply={() => {
                    dismissScreen();
                  }}
                />
              )}
              {isCommunityChat ? (
                data.isVerified ? (
                  <View style={styles.divider} />
                ) : null
              ) : (
                <View style={styles.divider} />
              )}
              <Show
                when={
                  !isSentBySelf
                    ? isCommunityChat
                      ? data.isVerified
                      : true
                    : false
                }
              >
                <ReportMenuOption
                  label={isCommunityChat ? 'Report' : 'Report & unmatch'}
                  onPressReport={() => {
                    onPressReport();
                  }}
                />
              </Show>
            </>
          </Show>
          <Show when={isSentBySelf}>
            <DeleteMenuOption
              chatRoomId={chatRoomId}
              isCommunityChat={isCommunityChat}
              messageId={message.messageId}
              isNotSent={
                message.sendStatus === 'failed' ||
                message.sendStatus === 'sending'
              }
              onDelete={() => {
                dismissScreen();
              }}
            />
          </Show>
        </View>
      </Animated.View>
    ),
    [
      chatRoomId,
      chatroomIdentifier,
      data.isVerified,
      dismissScreen,
      isCommunityChat,
      isSentBySelf,
      menuStyle,
      message,
      navigation,
      onPressReport,
      senderName,
    ]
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
        {height < screenHeight * 0.75 ? (
          <CommunityBubble
            isVerified
            isSentBySelf={isSentBySelf}
            showDetails={isCommunityChat ?? false}
            type={message.type}
            userPhoto={message.senderMeta?.profilePhoto ?? ''}
            username={message.senderMeta?.handle ?? ''}
          >
            {commonComponent()}
          </CommunityBubble>
        ) : null}

        {isCommunityChat ? (
          CommunityChatView
        ) : isAIBotChatroom ? (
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
            {!isSentBySelf && !enableNewLongPressUi ? (
              <ReactionContent
                chatroomId={chatRoomId}
                chatroomIdentifier={chatroomIdentifier}
                isCommunityMessage={!!isCommunityChat}
                messageId={message.messageId}
                reactions={message.reactions}
                onSendReaction={() => {
                  navigation.goBack();
                }}
              />
            ) : null}
            <View style={isSentBySelf ? styles.selfUserMenu : styles.menu}>
              <Show when={isSentBySelf}>
                <ReplyMenuOption
                  isCommunityChat={isCommunityChat ?? false}
                  message={message}
                  messageSenderName={senderName}
                  onCopy={enableNewLongPressUi ? copyMessage : undefined}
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
              </Show>
              {isSentBySelf && readReceiptOption ? (
                <Pressable
                  style={{
                    borderTopWidth: 1,
                    borderTopColor: colors.divider.dividerWhiteDiv,
                    paddingVertical: 12,
                    alignItems: 'center',
                    flexDirection: 'row',
                    justifyContent: 'center',
                    gap: 8,
                  }}
                  onPress={() => {
                    navigation.goBack();
                    readReceiptOption.onPress('popup');
                  }}
                >
                  <ReadIcon />
                  <StyledText>{readReceiptOption.actionTitle}</StyledText>
                </Pressable>
              ) : null}
              <Show when={message.senderId !== 18868}>
                <>
                  {isCommunityChat ? (
                    data.isVerified ? (
                      <View style={styles.divider} />
                    ) : null
                  ) : null}
                  {isCommunityChat ? (
                    data.isVerified ? (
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
                    ) : null
                  ) : !isSentBySelf ? (
                    <ReplyMenuOption
                      isCommunityChat={isCommunityChat ?? false}
                      message={message}
                      messageSenderName={senderName}
                      onCopy={enableNewLongPressUi ? copyMessage : undefined}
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
                  ) : (
                    <View
                      style={{
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderTopWidth: 1,
                        borderTopColor: colors.divider.dividerWhiteDiv,
                      }}
                    >
                      <DeleteMenuOption
                        chatRoomId={chatRoomId}
                        isCommunityChat={isCommunityChat}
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
                    </View>
                  )}
                  {isCommunityChat ? (
                    data.isVerified ? (
                      <View style={styles.divider} />
                    ) : null
                  ) : (
                    <View style={isSentBySelf ? {} : styles.divider} />
                  )}
                  <Show
                    when={
                      !isSentBySelf
                        ? isCommunityChat
                          ? data.isVerified
                          : true
                        : false
                    }
                  >
                    <ReportMenuOption
                      aiHelperCallback={aiHelperCallback}
                      label={isCommunityChat ? 'Report' : 'Report & unmatch'}
                      message={message}
                      type={message.type}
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
            {!isSentBySelf && enableNewLongPressUi ? (
              <ReactionContent
                chatroomId={chatRoomId}
                chatroomIdentifier={chatroomIdentifier}
                isCommunityMessage={!!isCommunityChat}
                messageId={message.messageId}
                reactions={message.reactions}
                onSendReaction={() => {
                  navigation.goBack();
                }}
              />
            ) : null}
          </Animated.View>
        )}
      </View>
    </Pressable>
  );
};

export default SelectedChatMessageScreen;
