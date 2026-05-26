import { CrossIcon, Show, StyledText } from '@components';
import { GiphyMediaView, GiphyRendition } from '@giphy/react-native-sdk';
import { Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';

import Constants from 'expo-constants';
import FastImage from '@d11/react-native-fast-image';
import type { Media } from '@types';
import type { Props } from './types';
import { getGifId } from '@utils';
import styles from './styles';

const REPLY_CHAR_LIMIT: number =
  Constants.expoConfig?.extra?.chatMessageReplyTextLimit;

const ChatInputBoxReplyTag = ({ reply, senderName, onClear }: Props) => {
  ///TODO Recycling key
  const isText = typeof reply.content === 'string';
  let text = isText ? (reply.content as string) : '';
  const hasMediaCaption =
    reply.type === 'media' || reply.type === 'mediaReply'
      ? !!reply.content[0].caption
      : false;
  if (
    !text &&
    reply.type == 'matchUserAction' &&
    reply.meta?.matchUserActions?.pokeNote?.length > 0
  ) {
    text = reply.meta.matchUserActions.pokeNote;
  }
  if (text.length > REPLY_CHAR_LIMIT) {
    text = `${text.substring(0, REPLY_CHAR_LIMIT)}...`;
  }
  const mediaData =
    !isText && reply.content.length > 0
      ? (reply.content[0] as Media)
      : reply.type === 'povReply'
      ? { url: reply.meta.contentUrl, type: 'image' }
      : null;

  let isGif = false;
  let gifId: string | null = null;
  let mediaUrl: string | null = null;
  if (mediaData && reply.type !== 'povReply') {
    mediaUrl = mediaData.url;
    if (mediaData.type === 'gif') {
      isGif = true;
      gifId = getGifId(mediaData.url);
    }
  }
  if (reply.type === 'povReply' && reply.sendStatus === 'sending') {
    mediaUrl = reply.meta.contentUrl;
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.contentWrapper}>
        <View style={styles.textContentWrapper}>
          <StyledText style={styles.name} variant="b2-m">
            {senderName}
          </StyledText>
          <Show when={isText}>
            <StyledText style={styles.textMessage} variant="b2-m">
              {text}
            </StyledText>
          </Show>
          {hasMediaCaption ? (
            <StyledText style={styles.textMessage} variant="b2-m">
              {`${reply.content[0].caption.substring(
                0,
                Math.max(reply.content[0].caption.length, REPLY_CHAR_LIMIT)
              )}...`}
            </StyledText>
          ) : null}
        </View>

        <Show when={!!mediaData && !mediaData.isViewOnce}>
          <Show
            when={!isGif}
            fallback={
              <View style={styles.media}>
                <GiphyMediaView
                  autoPlay
                  media={{ id: gifId! }}
                  renditionType={GiphyRendition.FixedWidthSmall}
                  style={styles.gif}
                />
              </View>
            }
          >
            <FastImage
              resizeMode="cover"
              //  recyclingKey={mediaUrl}
              source={{ uri: mediaUrl ?? '' }}
              style={styles.media}
            />
          </Show>
        </Show>
      </View>
      <Pressable onPress={onClear}>
        <CrossIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
      </Pressable>
    </View>
  );
};

export default ChatInputBoxReplyTag;
