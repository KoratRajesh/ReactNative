import { ReactNode, useRef } from 'react';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import {
  GiphyMediaView,
  GiphyRendition,
  ResizeMode,
} from '@giphy/react-native-sdk';

import BubbleReplyTag from '../BubbleReplyTag';
import { Show, StyledText } from '@components';

import { getGifId } from '../../utils';

import styles from './styles';

import type { GifProps, Props } from './types';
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
    (message.type === 'media' || message.type === 'mediaReply') &&
    message.content.length > 0
  ) {
    if (message.content[0].type === 'gif') {
      const gifId = getGifId(message.content[0].url);
      renderedMessage = <Gif id={gifId} />;
    } else {
      const messageId = message.messageId;
      renderedMessage = (
        <Image
          contentFit="cover"
          recyclingKey={messageId}
          source={message.content[0].url}
          style={styles.media}
        />
      );
    }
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

const Gif = ({ id }: GifProps) => {
  const giphyViewRef = useRef<GiphyMediaView>(null);
  const playTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const playGif = () => {
    if (playTimeoutRef.current) {
      clearTimeout(playTimeoutRef.current);
    }

    giphyViewRef.current?.resume();

    // Stop the GIF after 10 seconds of continuous playback.
    playTimeoutRef.current = setTimeout(() => {
      giphyViewRef.current?.pause();
      playTimeoutRef.current = null;
    }, 10000);
  };

  return (
    <Pressable style={styles.media} onPress={playGif}>
      <GiphyMediaView
        ref={giphyViewRef}
        autoPlay={false}
        media={{ id }}
        renditionType={GiphyRendition.FixedWidth}
        resizeMode={ResizeMode.Cover}
        style={styles.gif}
      />
      <View style={styles.gifCover} />
    </Pressable>
  );
};

export default BubbleContent;
