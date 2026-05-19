import type { MessageIconsRowProps, Props } from './types';
import {
  PlayIcon,
  ReplyFillIcon,
  Show,
  StyledText,
  Tag,
  ViewOnceIcon,
} from '@components';
import { colors, dimensions } from '@foundation';

import FastImage, { Source } from '@d11/react-native-fast-image';
import { View } from 'react-native';
import styles from './styles';
import React, { useMemo } from 'react';

const SCHMOOZE_STORIES_USER_ID = 18868;
const NEWLINE_REGEX = /(\r\n|\n|\r)/gm;

const getMediaTypeLabel = (contentType: string): string => {
  switch (contentType) {
    case 'gif':
      return 'GIF';
    case 'video':
      return 'Video';
    case 'image/b64':
    case 'image':
      return 'Photo';
    default:
      return 'Photo';
  }
};

const sanitizeText = (text: string): string => text.replace(NEWLINE_REGEX, '');

const ChatRoomTile = ({
  // createdAtTimestamp,
  isMessageSentBySelf,
  lastMessageDetails,
  name,
  profilePicUrl,
  isUnread,
  isDeleted,
  otherUserId,
  isCatfish,
  matchtype,
  isExpired = false,
}: Props) => {
  /**
   * TODO: Handle the following cases
   *
   * 1. Icebreaker
   * 2. Ask a Question
   * 3. Meme drop
   */

  const lastMessageLabel = useMemo(() => {
    if (!isDeleted && isExpired) return '⏱️ This match expired';
    if (isDeleted) {
      return 'left the chat';
    }

    if (lastMessageDetails?.isDeleted) {
      return 'This message was deleted';
    }

    if (!lastMessageDetails) {
      return 'Start your chat :)';
    }

    switch (lastMessageDetails.type) {
      case 'media':
      case 'mediaReply':
        return getMediaTypeLabel(lastMessageDetails.content[0].type);

      case 'text':
      case 'textReply':
      case 'clickableLink':
        return sanitizeText(lastMessageDetails.content);

      case 'povReply':
        return typeof lastMessageDetails.content === 'string'
          ? sanitizeText(lastMessageDetails.content)
          : getMediaTypeLabel(lastMessageDetails.content[0].type);

      case 'profileSectionReply':
        return sanitizeText(lastMessageDetails.content);
      default:
        return 'Start your chat :)';
    }
  }, [isExpired, isDeleted, lastMessageDetails]);

  const tagConfig = useMemo(() => {
    if (!isDeleted && isExpired) {
      return { isVisible: true, color: 'blue' as const, label: 'Rematch' };
    }
    if (isDeleted || otherUserId === SCHMOOZE_STORIES_USER_ID) {
      return { isVisible: false, color: 'blue' as const, label: 'New' };
    }

    if (!lastMessageDetails) {
      return { isVisible: true, color: 'blue' as const, label: 'New' };
    }

    if (!isMessageSentBySelf) {
      return { isVisible: true, color: 'lightBlue' as const, label: 'Reply' };
    }

    return { isVisible: false, color: 'blue' as const, label: 'New' };
  }, [
    isExpired,
    isDeleted,
    otherUserId,
    lastMessageDetails,
    isMessageSentBySelf,
  ]);

  const badgeSource: Source | undefined = useMemo(() => {
    switch (matchtype) {
      case 'COMPLIMENT':
        return require('@assets/images/chat-list-screen/compliment-s.webp');
      case 'SUPERLIKE':
        return require('@assets/images/chat-list-screen/suopervibe-s.webp');
      case 'POKE':
        return require('@assets/images/poke/circularPoke.webp');
      default:
        return undefined;
    }
  }, [matchtype]);

  const profilePlaceholder = useMemo(
    () => ({
      uri: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/user-placeholder.png',
    }),
    []
  );

  const profileImageSource = useMemo(
    () => ({
      uri: profilePicUrl?.includes('cloudinary')
        ? `https://drogon.schmooze.tech/v1/third-party/s3/cloudinary-ex/?source=chatlist&url=${encodeURIComponent(
            profilePicUrl
          )}`
        : profilePicUrl,
      cache: 'web' as const,
    }),
    [profilePicUrl]
  );

  const displayName = useMemo(
    () =>
      otherUserId === SCHMOOZE_STORIES_USER_ID ? 'Schmooze Stories' : name,
    [otherUserId, name]
  );

  const messageTextStyle = useMemo(
    () =>
      isUnread ? { color: colors.typography.vampireBlack } : styles.message,
    [isUnread]
  );
  return (
    <View style={styles.wrapper}>
      <View>
        <FastImage
          resizeMode="cover"
          source={profilePicUrl ? profileImageSource : profilePlaceholder}
          style={styles.avatar}
        />
        <Show when={!isDeleted && isExpired}>
          <View style={styles.imageOverlay} />
        </Show>
        <Show
          when={!!isCatfish}
          fallback={
            <Show when={badgeSource !== undefined}>
              <FastImage
                resizeMode="contain"
                source={badgeSource}
                style={styles.matchIcon}
              />
            </Show>
          }
        >
          <FastImage
            resizeMode="cover"
            source={require('@images/chat-list-screen/catfish-report.webp')}
            style={styles.catfish}
          />
        </Show>
        <Show when={isUnread}>
          <View style={styles.unread} />
        </Show>
      </View>
      <View style={styles.detailsWrapper}>
        <View style={styles.nameMessageWrapper}>
          <StyledText style={styles.name} variant={'h4'}>
            {displayName}
          </StyledText>
          <View style={styles.messageWrapper}>
            <Show when={!!lastMessageDetails && !isExpired}>
              <MessageIconsRow
                isSentBySelf={isMessageSentBySelf}
                lastMessageDetails={lastMessageDetails!}
              />
            </Show>
            <StyledText
              numberOfLines={1}
              style={messageTextStyle}
              variant={isUnread ? 'b2-m' : 'b2'}
            >
              {lastMessageLabel}
            </StyledText>
          </View>
        </View>

        <View style={styles.timeTagWrapper}>
          <Show
            when={otherUserId !== SCHMOOZE_STORIES_USER_ID}
            fallback={
              <View
                style={[
                  styles.playIcon,
                  isUnread ? null : styles.hiddenTagWrapper,
                ]}
              >
                <PlayIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[4]}
                />
              </View>
            }
          >
            <View style={tagConfig.isVisible ? null : styles.hiddenTagWrapper}>
              <Tag
                colorScheme={tagConfig.color}
                fontVariant="c1-m"
                label={tagConfig.label}
                size="md"
              />
            </View>
          </Show>
        </View>
      </View>
    </View>
  );
};

const MessageIconsRow = React.memo(
  ({ isSentBySelf, lastMessageDetails }: MessageIconsRowProps) => {
    const messageInfo = useMemo(() => {
      const isMediaMessage =
        lastMessageDetails.type === 'media' ||
        lastMessageDetails.type === 'mediaReply';

      const isImageMessage =
        isMediaMessage &&
        (lastMessageDetails.content[0].type === 'image' ||
          lastMessageDetails.content[0].type === 'image/b64');

      const isViewOnce =
        isMediaMessage && !!lastMessageDetails.content[0].isViewOnce;
      const isOpened = !!lastMessageDetails.viewOnceOpenedAt;
      return { isMediaMessage, isImageMessage, isViewOnce, isOpened };
    }, [lastMessageDetails]);

    const shouldShowIcons = isSentBySelf || messageInfo.isMediaMessage;

    if (!shouldShowIcons) {
      return null;
    }
    return (
      <View style={styles.iconRow}>
        <Show when={isSentBySelf}>
          <View style={styles.replyIcon}>
            <ReplyFillIcon
              color={colors.typography.onyx}
              size={dimensions[3]}
            />
          </View>
        </Show>
        <Show when={messageInfo.isMediaMessage}>
          <Show when={messageInfo.isViewOnce}>
            <ViewOnceIcon isOpened={messageInfo.isOpened} size={16} />
          </Show>
          <Show when={!messageInfo.isViewOnce}>
            <Show
              when={messageInfo.isImageMessage}
              fallback={
                <FastImage
                  source={require('@images/common/video-icon.webp')}
                  style={styles.messageTextIcon}
                />
              }
            >
              <FastImage
                source={require('@images/common/image-icon.webp')}
                style={styles.messageTextIcon}
              />
            </Show>
          </Show>
        </Show>
      </View>
    );
  }
);

export default React.memo(ChatRoomTile);
