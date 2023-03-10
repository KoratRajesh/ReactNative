import { ReactNode } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';

import BubbleReplyTag from '../BubbleReplyTag';
import { Show, StyledText } from '@components';

import { convertGiphyUrlToMediaUrl } from '../../utils';

import styles from './styles';

import type { Props } from './types';
import type { ReplyMediaMessage, ReplyTextMessage } from '@types';

const BubbleContent = ({ message, otherUserName, selfId, selfName }: Props) => {
  // TODO: Handle messages based on `sendStatus` key.
  let renderedMessage: ReactNode | null = null;
  if (message.type === 'text' || message.type === 'textReply') {
    renderedMessage = (
      <StyledText style={styles.text} variant="b2-m">
        {message.content}
      </StyledText>
    );
  } else if (
    message.type === 'media' ||
    (message.type === 'mediaReply' && message.content.length > 0)
  ) {
    let contentUrl = message.content[0].url;
    if (message.content[0].type === 'gif') {
      contentUrl = convertGiphyUrlToMediaUrl(contentUrl);
    }

    renderedMessage = (
      <Image
        contentFit="cover"
        recyclingKey={contentUrl}
        source={contentUrl}
        style={styles.media}
      />
    );
  }

  const isSentBySelf = message.senderId === selfId;

  let repliedToMessageSenderName = '';
  const isReplyVisible =
    message.type === 'mediaReply' ||
    (message.type === 'textReply' && !message.reply.isDeleted);
  if (isReplyVisible) {
    repliedToMessageSenderName =
      message.reply.senderId === selfId ? selfName : otherUserName;
  }

  return (
    <View
      style={[
        styles.contentWrapper,
        message.type === 'text' ? styles.textContentWrapper : null,
      ]}
    >
      <Show when={isReplyVisible}>
        <BubbleReplyTag
          isSentBySelf={isSentBySelf}
          message={(message as ReplyMediaMessage | ReplyTextMessage).reply}
          senderName={repliedToMessageSenderName}
        />
      </Show>
      {renderedMessage}
    </View>
  );
};

export default BubbleContent;
