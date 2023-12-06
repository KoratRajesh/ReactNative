import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { Show, StyledText, Tag } from '@components';

// import { parseLastMessageTime } from '@utils';

import styles from './styles';

import type { MessageIconsRowProps, Props } from './types';
import { borderRadii, colors, dimensions } from '@foundation';

const MAX_MESSAGE_LENGTH = 16;

const ChatRoomTile = ({
  // createdAtTimestamp,
  isMessageSentBySelf,
  lastMessageDetails,
  name,
  profilePicUrl,
  isUnread,
  isDeleted,
  otherUserId,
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
            : 'Photo';
        break;
      case 'text':
      case 'textReply':
        lastMessageLabel =
          lastMessageDetails.content.length > MAX_MESSAGE_LENGTH
            ? lastMessageDetails.content
                .replace(/(\r\n|\n|\r)/gm, '')
                .substring(0, MAX_MESSAGE_LENGTH) + '...'
            : lastMessageDetails.content.replace(/(\r\n|\n|\r)/gm, '');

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
    lastMessageLabel = '... left the chat';
  }

  let isTagVisible = false;
  let tagColor: 'green' | 'yellow' = 'green';
  let tagLabel = 'New';
  if (!lastMessageDetails) {
    isTagVisible = true;
  } else if (!!lastMessageDetails && !isMessageSentBySelf) {
    isTagVisible = true;
    tagColor = 'yellow';
    tagLabel = 'Reply';
  }

  if (isDeleted) {
    isTagVisible = false;
  }

  return (
    <View style={styles.wrapper}>
      <View>
        <FastImage
          resizeMode="cover"
          style={styles.avatar}
          source={{
            uri: profilePicUrl,
            cache: 'immutable',
          }}
        />
        <Show when={isUnread}>
          <View
            style={{
              position: 'absolute',
              backgroundColor: colors.cinnabarRed,
              borderColor: colors.white,
              borderWidth: 1.6,
              height: dimensions[3],
              width: dimensions[3],
              borderRadius: borderRadii['full'],
              top: -1,
              right: 2,
            }}
          />
        </Show>
      </View>
      <View style={styles.detailsWrapper}>
        <View style={styles.nameMessageWrapper}>
          <StyledText style={styles.name} variant={'h4'}>
            {otherUserId === 18868 ? 'Schmooze Stories' : name}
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
              style={isUnread ? { color: colors.vampireBlack } : styles.message}
              variant={'b2-m'}
            >
              {lastMessageLabel}
            </StyledText>
          </View>
        </View>

        <View style={styles.timeTagWrapper}>
          <View style={isTagVisible ? null : styles.hiddenTagWrapper}>
            <Tag
              colorScheme={tagColor}
              fontVariant="c1-m"
              label={tagLabel}
              size="md"
            />
          </View>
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
    isMediaMessage && lastMessageDetails.content[0].type === 'image';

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
