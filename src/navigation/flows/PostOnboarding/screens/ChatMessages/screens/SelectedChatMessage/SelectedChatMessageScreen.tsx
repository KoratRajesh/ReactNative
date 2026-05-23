import { ReadIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  Dimensions,
  LayoutChangeEvent,
  Pressable,
  View,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';
import {
  AskCupidMenuOption,
  CopyMenuOption,
  DeleteMenuOption,
  ReactionContent,
  ReplyMenuOption,
  ReportMenuOption,
} from './components';

import FastImage from '@d11/react-native-fast-image';
import { useUserDetailsQuery } from '@hooks';
import Clipboard from '@react-native-clipboard/clipboard';
import type { Reaction } from '@types';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BubbleContent } from '../../components';
import CommunityBubble from '../CommunityChat/components/CommunityBubble/CommunityBubble';
import { AIHelperCallbackEnum } from './components/ReportMenuOption/types';
import styles from './styles';
import type { Props } from './types';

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
  const menuDebounceRef = useRef<ReturnType<typeof setTimeout>>(null);
  const [menuOpacity, setMenuOpacity] = useState<number>(0);
  const [menuHeight, setMenuHeight] = useState<number>(0);
  const screenHeight = Dimensions.get('window').height;
  const isSentBySelf = message.senderId === data.userId;
  const senderName = isSentBySelf ? '' : otherUserName;
  const { top, bottom } = useSafeAreaInsets();
  const spaceAbove = coordinates.pageY - top;
  const spaceBelow = screenHeight - spaceAbove - height - bottom;
  const isSpaceAvailableAtTop = spaceAbove - menuHeight > 0;
  const isSpaceAvailableAtBottom = spaceBelow - menuHeight > 0;

  const messageWrapperStyle =
    isSpaceAvailableAtTop || isSpaceAvailableAtBottom
      ? {
          top: coordinates.pageY,
          left: coordinates.pageX,
          opacity: menuOpacity,
        }
      : { opacity: menuOpacity };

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

  const askCupid = useCallback(() => {
    dismissScreen();
  }, [dismissScreen]);
  const appearedEventSentRef = useRef<boolean>(false);
  useEffect(() => {
    if (!appearedEventSentRef.current && chatRoomId) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Chatroom,
        eventName: 'Long Press - Modal Appeared',
        properties: {
          chatroom_id: chatRoomId,
        },
      });
      appearedEventSentRef.current = true;
    }
  }, [chatRoomId]);
  const copyMessage = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.AIChatScreen,
      eventName: 'Message Selected : Copy Option',
    });
    if (typeof message.content === 'string')
      Clipboard.setString(message.content);
    dismissScreen();
  }, [dismissScreen, message.content]);

  const reportResponse = useCallback(() => {
    if (onPressFeedback) {
      navigation.goBack();
      onPressFeedback();
    }
  }, [navigation, onPressFeedback]);
  useEffect(() => {
    const timer = setTimeout(() => {
      setMenuOpacity(1);
    }, 50);
    return () => clearTimeout(timer);
  }, []);
  const menuStyle = useMemo(() => {
    let top: number;
    if (isSpaceAvailableAtTop) {
      top = coordinates.pageY - menuHeight - dimensions[2];
    } else if (isSpaceAvailableAtBottom) {
      top = coordinates.pageY + height + dimensions[2];
    } else {
      top = screenHeight / 2 - menuHeight / 2;
    }

    const style: ViewStyle = {
      position: 'absolute',
      gap: 8,
      flexDirection: 'column',
      zIndex: 10,
      elevation: 10,
      marginHorizontal: dimensions[5],
      top,
      opacity: menuOpacity,
      ...(isSentBySelf ? { right: 0 } : { left: 0 }),
    };

    return style;
  }, [
    coordinates.pageY,
    height,
    isSentBySelf,
    isSpaceAvailableAtBottom,
    isSpaceAvailableAtTop,
    menuHeight,
    screenHeight,
    menuOpacity,
  ]);

  const onPressReport = useCallback(() => {
    if (!onReportProfile) return;
    dismissScreen();
    onReportProfile(message.messageId);
  }, [dismissScreen, message.messageId, onReportProfile]);

  const commonComponent = () => {
    return (
      <>
        <BubbleContent
          isCommunityChat={isCommunityChat ?? false}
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
  const aiHelperCallback = useCallback(
    (type: AIHelperCallbackEnum) => {
      _aiHelperCallback?.(type, message.messageId);
      dismissScreen();
    },
    [_aiHelperCallback, dismissScreen, message.messageId]
  );
  const handleMenuLayout = (e: LayoutChangeEvent) => {
    if (menuDebounceRef.current) {
      clearTimeout(menuDebounceRef.current);
    }
    const { height } = e.nativeEvent.layout;
    menuDebounceRef.current = setTimeout(() => {
      setMenuHeight(height);
      setMenuOpacity(1);
    }, 10);
  };
  const CommunityChatView = useMemo(
    () => (
      <Animated.View onLayout={handleMenuLayout}>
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
                  label={isCommunityChat ? 'Report' : 'Report'}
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
      message,
      navigation,
      onPressReport,
      senderName,
    ]
  );
  const menuOptions = useMemo(() => {
    return (
      <View style={menuStyle}>
        {isCommunityChat ? (
          CommunityChatView
        ) : isAIBotChatroom ? (
          <Animated.View style={styles.menu} onLayout={handleMenuLayout}>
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
          <Animated.View onLayout={handleMenuLayout}>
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
                        dismissScreen();
                      }}
                    />
                  ) : (
                    <View
                      style={{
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
                      label={isCommunityChat ? 'Report' : 'Report'}
                      message={message}
                      type={message.type}
                      onPressReport={() => {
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
    );
  }, [
    CommunityChatView,
    aiHelperCallback,
    askCupid,
    chatRoomId,
    chatroomIdentifier,
    copyMessage,
    data.isVerified,
    dismissScreen,
    enableNewLongPressUi,
    isAIBotChatroom,
    isCommunityChat,
    isSentBySelf,
    menuStyle,
    message,
    navigation,
    onPressReport,
    readReceiptOption,
    reportResponse,
    senderName,
  ]);
  return (
    <Pressable style={styles.wrapper} onPress={dismissScreen}>
      <View style={messageWrapperStyle}>
        {isSpaceAvailableAtBottom || isSpaceAvailableAtTop ? (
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
      </View>
      {menuOptions}
    </Pressable>
  );
};

export default SelectedChatMessageScreen;
