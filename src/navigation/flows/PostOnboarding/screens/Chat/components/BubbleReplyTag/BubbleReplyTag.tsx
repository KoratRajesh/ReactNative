import { ReactNode } from 'react';
import { Image, View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import Constants from 'expo-constants';

import { Show, StyledText } from '@components';

import { convertGiphyUrlToMediaUrl } from '../../utils';

import styles from './styles';

import type { Props } from './types';

const REPLY_CHAR_LIMIT: number =
  Constants.expoConfig?.extra?.chatMessageReplyTextLimit;

const BubbleReplyTag = ({ isSentBySelf, message, senderName }: Props) => {
  let renderedMessage: ReactNode | null = null;
  let contentUrl: string | null = null;

  // TODO: Handle replies on icebreaker, meme drop, and ask a question.
  if (message.type === 'text') {
    const text =
      message.content.length > REPLY_CHAR_LIMIT
        ? `${message.content.substring(0, REPLY_CHAR_LIMIT)}...`
        : message.content;

    renderedMessage = (
      <StyledText style={styles.text} variant="b2-m">
        {text}
      </StyledText>
    );
  } else if (message.type === 'media') {
    contentUrl = message.content[0].url;
    const isGif = message.content[0].type === 'gif';
    const label = isGif ? 'GIF' : 'Photo';

    if (isGif) {
      contentUrl = convertGiphyUrlToMediaUrl(contentUrl);
    }

    renderedMessage = (
      <View style={styles.mediaMessage}>
        <Show
          when={isGif}
          fallback={
            <Image
              source={require('@images/common/image-icon.webp')}
              style={styles.mediaReplyIcon}
            />
          }
        >
          <Image
            source={require('@images/common/video-icon.webp')}
            style={styles.mediaReplyIcon}
          />
        </Show>
        <StyledText style={styles.mediaMessageText} variant="c1-m">
          {label}
        </StyledText>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.wrapper,
        isSentBySelf ? styles.selfBubbleWrapper : styles.otherUserBubbleWrapper,
      ]}
    >
      <View style={styles.textContentWrapper}>
        <StyledText style={styles.name} variant="b2-m">
          {senderName}
        </StyledText>
        {renderedMessage}
      </View>
      <Show when={!!contentUrl}>
        <ExpoImage
          contentFit="cover"
          recyclingKey={contentUrl}
          source={contentUrl}
          style={styles.media}
        />
      </Show>
    </View>
  );
};

export default BubbleReplyTag;
