import type { MessageIconsRowProps, Props } from './types';
import { PlayIcon, Show, StyledText, Tag } from '@components';
import { colors, dimensions } from '@foundation';

import FastImage from 'react-native-fast-image';
import { View } from 'react-native';
import { primitiveStorage } from '@storage';
import styles from './styles';

// import { parseLastMessageTime } from '@utils';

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
}: Props) => {
  /**
   * TODO: Handle the following cases
   *
   * 1. Icebreaker
   * 2. Ask a Question
   * 3. Meme drop
   */
  let lastMessageLabel = 'Start your chat :)';

  if (lastMessageDetails) {
    switch (lastMessageDetails.type) {
      case 'media':
      case 'mediaReply':
        lastMessageLabel =
          lastMessageDetails.content[0].type === 'gif'
            ? 'GIF'
            : lastMessageDetails.content[0].type === 'video'
            ? 'Video'
            : lastMessageDetails.content[0].type === 'image/b64'
            ? 'Photo'
            : 'Photo';
        break;
      case 'text':
      case 'textReply':
        lastMessageLabel = lastMessageDetails.content.replace(
          /(\r\n|\n|\r)/gm,
          ''
        );
        break;
      case 'clickableLink':
        lastMessageLabel = lastMessageDetails.content.replace(
          /(\r\n|\n|\r)/gm,
          ''
        );
        break;
      case 'povReply':
        lastMessageLabel =
          typeof lastMessageDetails.content === 'string'
            ? lastMessageDetails.content.replace(/(\r\n|\n|\r)/gm, '')
            : lastMessageDetails.content[0].type === 'gif'
            ? 'GIF'
            : lastMessageDetails.content[0].type === 'video'
            ? 'Video'
            : lastMessageDetails.content[0].type === 'image/b64'
            ? 'Photo'
            : 'Photo';
        break;
    }
  }
  if (lastMessageDetails?.isDeleted) {
    lastMessageLabel = 'This message was deleted';
  }

  // const renderedTimestamp = parseLastMessageTime(
  //   lastMessageDetails?.updatedAt ?? createdAtTimestamp
  // );

  if (isDeleted) {
    lastMessageLabel = 'left the chat';
  }

  let isTagVisible = false;
  let tagColor: 'green' | 'yellow' | 'red' = 'green';
  let tagLabel = 'New';
  if (!lastMessageDetails) {
    isTagVisible = true;
  } else if (!!lastMessageDetails && !isMessageSentBySelf) {
    isTagVisible = true;
    tagColor = 'yellow';
    tagLabel = 'Reply';
  }

  if (isDeleted || otherUserId === 18868) {
    isTagVisible = false;
  }

  return (
    <View style={styles.wrapper}>
      <View>
        <FastImage
          resizeMode="cover"
          style={styles.avatar}
          source={{
            uri: profilePicUrl?.includes('cloudinary')
              ? `https://drogon.schmooze.tech/v1/third-party/s3/cloudinary-ex/?source=chatlist&url=${encodeURIComponent(
                  profilePicUrl
                )}`
              : profilePicUrl,
            cache: 'web',
            headers: {
              Authorization: primitiveStorage.getString('authToken') ?? '',
            },
          }}
        />
        <Show when={!!isCatfish}>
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
            {otherUserId === 18868 ? 'Schmooze Boo' : name}
          </StyledText>
          <View style={styles.messageWrapper}>
            <Show when={!!lastMessageDetails}>
              <MessageIconsRow
                isSentBySelf={isMessageSentBySelf}
                lastMessageDetails={lastMessageDetails!}
              />
            </Show>
            {/* TODO: Show text in vampire black if message is unread. */}
            <StyledText
              numberOfLines={1}
              variant={'b2-m'}
              style={
                isUnread
                  ? { color: colors.typography.vampireBlack }
                  : styles.message
              }
            >
              {lastMessageLabel}
            </StyledText>
          </View>
        </View>

        <View style={styles.timeTagWrapper}>
          <Show
            when={otherUserId !== 18868}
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
            <View style={isTagVisible ? null : styles.hiddenTagWrapper}>
              <Tag
                colorScheme={tagColor}
                fontVariant="c1-m"
                label={tagLabel}
                size="md"
              />
            </View>
          </Show>
        </View>
      </View>
    </View>
  );
};

const MessageIconsRow = ({
  isSentBySelf,
  lastMessageDetails,
}: MessageIconsRowProps) => {
  const isMediaMessage =
    !!lastMessageDetails &&
    (lastMessageDetails.type === 'media' ||
      lastMessageDetails.type === 'mediaReply');
  const isImageMessage =
    isMediaMessage &&
    (lastMessageDetails.content[0].type === 'image' ||
      lastMessageDetails.content[0].type === 'image/b64');

  return (
    <Show when={isSentBySelf || isMediaMessage}>
      <View style={styles.iconRow}>
        <Show when={isSentBySelf}>
          <FastImage
            source={require('@images/chat-list-screen/reply-icon.webp')}
            style={styles.replyIcon}
          />
        </Show>
        <Show when={isMediaMessage}>
          <Show
            when={isImageMessage}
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
      </View>
    </Show>
  );
};

export default ChatRoomTile;
