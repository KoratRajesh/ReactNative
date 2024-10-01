import { ActivityIndicator, Pressable, View } from 'react-native';
import type { NavigationProp, Props } from './types';
import { Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { forwardRef, useState } from 'react';

import Bubble from '../Bubble';
import BubbleContent from '../BubbleContent';
import BubbleReaction from '../BubbleReaction';
import CommunityBubble from '../../screens/CommunityChat/components/CommunityBubble/CommunityBubble';
import FastImage from 'react-native-fast-image';
import { convertBase100ToHex } from '@utils';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';

const UserSentMessage = forwardRef<View, Props>(
  (
    {
      message,
      otherUserName,
      selfUserId,
      onRetry,
      onClickAppAction,
      onGenerateLinkPreview,
      matchProfilePhoto,
      onPressReply,
      onPressPOVReply,
      isCommunityChat,
    },
    ref
  ) => {
    const [isResending, setIsResending] = useState(false);
    const showBubble = message.type !== 'aiGift';

    const isSentBySelf = message.senderId === selfUserId;
    const givenDate = new Date(message.createdAt);

    let hour: string | number = givenDate.getHours();
    hour = hour < 10 ? `0${hour}` : hour == 12 ? 12 : hour % 12;

    let minute: string | number = givenDate.getMinutes();
    minute = minute < 10 ? `0${minute}` : minute;
    const time =
      `${hour}:${minute}` + (givenDate.getHours() >= 12 ? ' pm' : ' am');
    const hasReaction = message.reactions.length > 0;

    const navigation = useNavigation<NavigationProp>();

    const navigateToMediaScreen = () => {
      if (
        message.type === 'matchUserAction' &&
        message.meta.matchUserActions.compliments[0].complimentedOnAsset.url?.endsWith(
          '.mp4'
        )
      ) {
        navigation.navigate('MessageMedia', {
          media: {
            isDeleted: message.isDeleted,
            thumbnailUrl:
              message.meta.matchUserActions.compliments[0].complimentedOnAsset
                .thumbnailUrl ?? '',
            mediaId: message.messageId,
            type: 'video',
            url: message.meta.matchUserActions.compliments[0]
              .complimentedOnAsset.url as string,
          },
        });
      }
      if (typeof message.content !== 'string') {
        const messageContent = message.content[0];
        if (
          messageContent.type === 'image' ||
          messageContent.type === 'video'
        ) {
          navigation.navigate('MessageMedia', { media: messageContent });
        }
      }
    };

    const TIME_COLOR = '#a1b565';

    const onPressResend = async () => {
      try {
        setIsResending(true);

        await onRetry();
        setIsResending(false);
      } catch (e) {
        console.log(e);
      } finally {
        setIsResending(false);
      }
    };

    return (
      <Pressable ref={ref} onPress={navigateToMediaScreen}>
        <Show
          when={showBubble}
          fallback={
            message.type === 'aiGift' ? (
              <>
                <FastImage
                  resizeMode="contain"
                  source={{ uri: message.meta.aiGift.itemUrl }}
                  style={{ height: 100, aspectRatio: 1 }}
                />
                <View style={{ marginLeft: 'auto' }}>
                  <Bubble
                    isSentBySelf={message.senderId === selfUserId}
                    maxWidth={80}
                    type="aiGift"
                  >
                    <StyledText variant="c1-m">{time}</StyledText>
                  </Bubble>
                </View>
              </>
            ) : null
          }
        >
          {isCommunityChat ? (
            <CommunityBubble
              isVerified
              isSentBySelf={message.senderId === selfUserId}
              type={message.type}
              userPhoto={message.senderMeta?.profilePhoto ?? ''}
              username={message.senderMeta?.handle ?? ''}
            >
              <BubbleContent
                matchProfilePhoto={matchProfilePhoto}
                message={message}
                otherUserName={otherUserName}
                selfId={selfUserId}
                onGenerateLinkPreview={onGenerateLinkPreview}
                onPressPOVReply={onPressPOVReply!}
                onPressReply={onPressReply!}
              />
              {(message.type === 'media' || message.type === 'mediaReply') &&
              message.content[0].type === 'gif' ? (
                <View
                  style={{
                    padding: 4,
                    position: 'absolute',
                    bottom: 12,
                    left: 12,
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
                    GIF
                  </StyledText>
                </View>
              ) : null}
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
                      message.senderId !== selfUserId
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
                      flex: 1,
                      height: 1,
                      marginVertical: 4,
                      backgroundColor:
                        selfUserId === message.senderId
                          ? colors.typography.tDisabled
                          : colors.greenShades.matchRecCard,
                    }}
                  />
                  <View
                    style={{
                      justifyContent: 'center',
                      flexDirection: 'row',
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
                        const { linkUrl } = message.meta;
                        switch (linkUrl) {
                          case 'inviteFriends://':
                            onClickAppAction('openReferral');
                            break;
                          case 'completeProfile://':
                            onClickAppAction('completeProfile');
                            break;
                          case 'verifyProfile://':
                            onClickAppAction('verifyProfile');
                            break;
                          default:
                            navigation.navigate('WebView', {
                              url: message.meta.linkUrl,
                              successUrl: message.meta.successUrl,
                            });
                        }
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
            <Bubble
              // isVerified
              isSentBySelf={message.senderId === selfUserId}
              type={message.type}
              // username="lumosMaximaL"
            >
              <BubbleContent
                matchProfilePhoto={matchProfilePhoto}
                message={message}
                otherUserName={otherUserName}
                selfId={selfUserId}
                onGenerateLinkPreview={onGenerateLinkPreview}
                onPressPOVReply={onPressPOVReply!}
                onPressReply={onPressReply!}
              />
              {(message.type === 'media' || message.type === 'mediaReply') &&
              message.content[0].type === 'gif' ? (
                <View
                  style={{
                    padding: 4,
                    position: 'absolute',
                    bottom: 12,
                    left: 12,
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
                    GIF
                  </StyledText>
                </View>
              ) : null}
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
                      message.senderId !== selfUserId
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
                      flex: 1,
                      height: 1,
                      marginVertical: 4,
                      backgroundColor:
                        selfUserId === message.senderId
                          ? colors.typography.tDisabled
                          : colors.greenShades.matchRecCard,
                    }}
                  />
                  <View
                    style={{
                      justifyContent: 'center',
                      flexDirection: 'row',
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
                        const { linkUrl } = message.meta;
                        switch (linkUrl) {
                          case 'inviteFriends://':
                            onClickAppAction('openReferral');
                            break;
                          case 'completeProfile://':
                            onClickAppAction('completeProfile');
                            break;
                          case 'verifyProfile://':
                            onClickAppAction('verifyProfile');
                            break;
                          default:
                            navigation.navigate('WebView', {
                              url: message.meta.linkUrl,
                              successUrl: message.meta.successUrl,
                            });
                        }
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
        </Show>

        <Show when={hasReaction}>
          <View
            style={[
              styles.reactionWrapper,
              isSentBySelf
                ? styles.selfReactionWrapper
                : styles.otherUserReactionWrapper,
            ]}
          >
            <BubbleReaction userSent={isSentBySelf} />
          </View>
        </Show>
        <Show when={message.sendStatus === 'failed' && !isResending}>
          <Pressable
            style={[
              styles.reactionWrapper,
              isSentBySelf
                ? styles.selfReactionWrapper
                : styles.otherUserReactionWrapper,
            ]}
            onPress={onPressResend}
          >
            <FastImage
              source={require('@images/chat-screen/retry-send.webp')}
              style={{
                height: 20,
                width: 20,
              }}
            />
          </Pressable>
        </Show>
        <Show when={isResending}>
          <Pressable
            style={[
              styles.reactionWrapper,
              isSentBySelf
                ? styles.selfReactionWrapper
                : styles.otherUserReactionWrapper,
            ]}
          >
            <ActivityIndicator />
          </Pressable>
        </Show>
        <Show when={message.sendStatus === 'autoResending'}>
          <Pressable
            style={[
              styles.reactionWrapper,
              isSentBySelf
                ? styles.selfReactionWrapper
                : styles.otherUserReactionWrapper,
            ]}
          >
            <ActivityIndicator />
          </Pressable>
        </Show>
      </Pressable>
    );
  }
);

export default UserSentMessage;
