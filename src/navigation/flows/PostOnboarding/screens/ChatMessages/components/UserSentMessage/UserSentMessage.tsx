import { LinkIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import {
  useCommunityMessageReactionQuery,
  useFetchInitData,
  useOpenViewOnceMutation,
} from '@hooks';
import { forwardRef, useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Linking,
  Pressable,
  View,
} from 'react-native';
import type { NavigationProp, Props } from './types';

import FastImage from '@d11/react-native-fast-image';
import { useQueryClient } from '@providers';
import { useNavigation } from '@react-navigation/native';
import { QueryKeyGenerator } from '@utils';
import CommunityBubble from '../../screens/CommunityChat/components/CommunityBubble/CommunityBubble';
import Bubble from '../Bubble';
import BubbleContent from '../BubbleContent';
import BubbleReaction from '../BubbleReaction';
import styles from './styles';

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
      chatRoomId,
    },
    ref
  ) => {
    const [isResending, setIsResending] = useState(false);
    const showBubble = message.type !== 'aiGift';

    const isSentBySelf = message.senderId === selfUserId;
    const givenDate = new Date(message.createdAt);
    const { data } = useFetchInitData();
    const { mutate: openViewOnce } = useOpenViewOnceMutation();
    let hour: string | number = givenDate.getHours();
    hour = hour < 10 ? `0${hour}` : hour == 12 ? 12 : hour % 12;

    let minute: string | number = givenDate.getMinutes();
    minute = minute < 10 ? `0${minute}` : minute;
    const time =
      `${hour}:${minute}` + (givenDate.getHours() >= 12 ? ' pm' : ' am');

    const { data: communityReactions } = useCommunityMessageReactionQuery({
      chatroomId: chatRoomId,
      messageId: message.messageId,
      isCommunityChat: isCommunityChat ?? false,
    });

    const queryClient = useQueryClient();
    const hasReaction = isCommunityChat
      ? communityReactions && communityReactions?.length > 0
      : message.reactions.length > 0;

    const navigation = useNavigation<NavigationProp>();

    const navigateToMediaScreen = useCallback(() => {
      Keyboard.dismiss();
      setTimeout(() => {
        if (
          message.type === 'matchUserAction' &&
          message.meta?.matchUserActions?.compliments[0]?.complimentedOnAsset?.url?.endsWith(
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
            messageContent.type === 'image/b64' ||
            messageContent.type === 'video'
          ) {
            if (
              message.viewOnceOpenedAt ||
              (messageContent.isViewOnce && isSentBySelf)
            ) {
              return;
            }
            if (messageContent.isViewOnce) {
              openViewOnce({
                chatroomId: chatRoomId,
                messageId: message.messageId,
              });
            }
            navigation.navigate('MessageMedia', {
              media: messageContent,
              postId: message?.postId,
            });
          }
        }
      }, 100);
    }, [
      chatRoomId,
      message.content,
      message.isDeleted,
      message.messageId,
      message.meta?.matchUserActions?.compliments,
      message.type,
      message?.postId,
      message.viewOnceOpenedAt,
      isSentBySelf,
      navigation,
      openViewOnce,
    ]);

    const TIME_COLOR = '#a1b565';

    const commonComponent = useCallback(() => {
      return (
        <>
          <BubbleContent
            isCommunityChat={isCommunityChat ?? false}
            matchProfilePhoto={matchProfilePhoto}
            message={message}
            otherUserName={otherUserName}
            selfId={selfUserId}
            onGenerateLinkPreview={onGenerateLinkPreview}
            onPressPOVReply={onPressPOVReply!}
            onPressReply={onPressReply!}
          />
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

          {message.type === 'clickableLink' ? (
            <View style={{ flex: 1, overflow: 'visible', gap: dimensions[2] }}>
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
              <View style={styles.linkWrapper}>
                <LinkIcon color={colors.primary.yaleBlue} strokeWidth={1.6} />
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
                        if (linkUrl.includes('swiggy')) {
                          Linking.openURL(
                            data?.swiggyValentinesCampaignDetails.linkUrl ??
                              message.meta.linkUrl
                          );
                        } else {
                          Linking.openURL(message.meta.linkUrl);
                        }
                      // navigation.navigate('WebView', {
                      //   url: message.meta.linkUrl,
                      //   successUrl: message.meta.successUrl,
                      // });
                    }
                  }}
                >
                  <StyledText style={{ color: colors.primary.yaleBlue }}>
                    {message.meta.linkText}
                  </StyledText>
                </Pressable>
              </View>
            </View>
          ) : null}
        </>
      );
    }, [
      data?.swiggyValentinesCampaignDetails.linkUrl,
      isCommunityChat,
      matchProfilePhoto,
      message,
      onClickAppAction,
      onGenerateLinkPreview,
      onPressPOVReply,
      onPressReply,
      otherUserName,
      selfUserId,
      time,
    ]);

    const onPressResend = useCallback(async () => {
      if (isResending) {
        console.warn('Retry already in progress');
        return;
      }

      try {
        setIsResending(true);
        await onRetry();
      } catch (e) {
        console.log(e);
      } finally {
        setIsResending(false);
      }
    }, [isResending, onRetry]);
    return (
      <Pressable
        ref={ref}
        style={{
          marginBottom: hasReaction ? 12 : 0,
        }}
        onPress={navigateToMediaScreen}
      >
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
              showDetails
              isSentBySelf={message.senderId === selfUserId}
              type={message.type}
              userPhoto={message.senderMeta?.profilePhoto ?? ''}
              username={message.senderMeta?.handle ?? ''}
            >
              {commonComponent()}
            </CommunityBubble>
          ) : (
            <CommunityBubble
              isVerified
              isSentBySelf={message.senderId === selfUserId}
              showDetails={false}
              type={message.type}
              userPhoto={message.senderMeta?.profilePhoto ?? ''}
              username="lumosMaximaL"
            >
              {commonComponent()}
            </CommunityBubble>
          )}
        </Show>

        <Show when={hasReaction}>
          <Pressable
            style={[
              styles.reactionWrapper,
              isSentBySelf
                ? styles.selfReactionWrapper
                : styles.otherUserReactionWrapper,
            ]}
            onPress={() => {
              if (isCommunityChat)
                queryClient.setQueryData(
                  QueryKeyGenerator.ReactionSheet(),
                  () => {
                    return {
                      reactions: isCommunityChat
                        ? communityReactions ?? []
                        : message.reactions,
                      messageId: message.messageId,
                    };
                  }
                );
            }}
          >
            <BubbleReaction
              userSent={isSentBySelf}
              reactions={
                communityReactions && communityReactions.length > 0
                  ? communityReactions
                  : message.reactions
              }
            />
          </Pressable>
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
              style={styles.retry}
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
