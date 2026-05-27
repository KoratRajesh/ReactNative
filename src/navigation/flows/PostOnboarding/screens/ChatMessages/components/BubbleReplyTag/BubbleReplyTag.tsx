import {
  GiphyMediaView,
  GiphyRendition,
  ResizeMode,
} from '@giphy/react-native-sdk';
import { Pressable, View } from 'react-native';
import { Show, StyledText } from '@components';

import Constants from 'expo-constants';
import FastImage from '@d11/react-native-fast-image';
import type { Props } from './types';
import { ReactNode } from 'react';
import { getGifId } from '@utils';
import styles from './styles';

const REPLY_CHAR_LIMIT: number =
  Constants.expoConfig?.extra?.chatMessageReplyTextLimit;

//TODO Recycling

const BubbleReplyTag = ({
  isSentBySelf,
  message,
  senderName,
  onPressReply,
  onPressPOVReply,
  parentMessageType,
}: Props) => {
  let renderedMessage: ReactNode | null = null;
  let contentUrl: string | null = null;
  let isGif = false;
  let isVideo = false;
  let gifId: string | null = null;

  if (
    message.type === 'povReply' &&
    !['text', 'textReply', 'media', 'mediaReply'].includes(parentMessageType)
  ) {
    const text = message.meta.predictionText;
    const imageUrl = message.meta.contentUrl;

    renderedMessage = (
      <Pressable onPress={onPressPOVReply}>
        <View
          style={{
            flexDirection: 'row',
            alignContent: 'center',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <View
            style={{
              flex: 1,

              justifyContent: 'center',
            }}
          >
            <StyledText style={styles.name} variant="b2-m">
              {senderName}
            </StyledText>

            <StyledText numberOfLines={3} variant="b2-m">
              {text as string}
            </StyledText>
          </View>

          <FastImage
            resizeMode="cover"
            // recyclingKey={contentUrl}
            style={styles.media}
            source={{
              uri: imageUrl ?? '',
            }}
          />
        </View>
      </Pressable>
    );
    return (
      <Pressable
        style={[
          styles.wrapper,
          isSentBySelf
            ? styles.selfBubbleWrapper
            : styles.otherUserBubbleWrapper,
          { padding: 8 },
        ]}
        onPress={onPressReply}
      >
        <View style={styles.textContentWrapper}>{renderedMessage}</View>
        <Show when={!!contentUrl}>
          <Show
            when={!isGif}
            fallback={
              <View style={styles.media}>
                <GiphyMediaView
                  autoPlay
                  media={{ id: gifId! }}
                  renditionType={GiphyRendition.DownsizedStill}
                  resizeMode={ResizeMode.Cover}
                  style={styles.gif}
                />
                <View style={styles.gifCover} />
              </View>
            }
          >
            <FastImage
              resizeMode="cover"
              // recyclingKey={contentUrl}
              style={styles.media}
              source={{
                uri: contentUrl ?? '',
              }}
            />
          </Show>
        </Show>
      </Pressable>
    );
  }

  // TODO: Handle replies on icebreaker, meme drop, and ask a question.
  if (message.type === 'text') {
    const text = message.content;

    renderedMessage = (
      <StyledText numberOfLines={3} style={styles.text} variant="b2-m">
        {text}
      </StyledText>
    );
  } else if (message.type === 'media') {
    contentUrl = message.content[0].url;

    if (message.content[0].type === 'gif') {
      isGif = true;
      gifId = getGifId(contentUrl);
    } else if (message.content[0].type === 'video') {
      isVideo = true;
      contentUrl = message.content[0].thumbnailUrl;
    }
    const hasCaption = !!message.content[0].caption;
    const label = isGif ? 'GIF' : isVideo ? 'Video' : 'Photo';
    renderedMessage = (
      <View style={styles.mediaMessage}>
        <Show
          when={isGif}
          fallback={
            isVideo ? (
              <FastImage
                source={require('@images/common/video-icon.webp')}
                style={styles.mediaReplyIcon}
              />
            ) : (
              <FastImage
                source={require('@images/common/image-icon.webp')}
                style={styles.mediaReplyIcon}
              />
            )
          }
        >
          <FastImage
            source={require('@images/common/video-icon.webp')}
            style={styles.mediaReplyIcon}
          />
        </Show>
        <StyledText
          style={[styles.mediaMessageText, { marginLeft: 4, marginRight: 16 }]}
          variant="c1-m"
        >
          {hasCaption
            ? (message.content[0].caption?.length ?? 0) > REPLY_CHAR_LIMIT
              ? `${message.content[0].caption?.substring(
                  0,
                  REPLY_CHAR_LIMIT
                )}...`
              : message.content[0].caption
            : label}
        </StyledText>
      </View>
    );
  } else if (message.type === 'matchUserAction') {
    const text =
      (message.content.length ||
        message?.meta?.matchUserActions?.pokeNote?.length ||
        0) > REPLY_CHAR_LIMIT
        ? `${(
            message.content ||
            message?.meta?.matchUserActions?.pokeNote ||
            ''
          ).substring(0, REPLY_CHAR_LIMIT)}...`
        : message.content || message?.meta?.matchUserActions?.pokeNote || '';

    renderedMessage = (
      <StyledText style={styles.text} variant="b2-m">
        {text}
      </StyledText>
    );
  } else if (message.type === 'povReply') {
    const isText = typeof message.content === 'string';
    if (isText) {
      const text = message.content;

      renderedMessage = (
        <StyledText numberOfLines={3} style={styles.text} variant="b2-m">
          {text}
        </StyledText>
      );
    } else {
      contentUrl = message.content[0].url;

      if (message.content[0].type === 'gif') {
        isGif = true;
        gifId = getGifId(contentUrl);
      } else if (message.content[0].type === 'video') {
        isVideo = true;
        contentUrl = message.content[0].thumbnailUrl;
      }
      const label = isGif ? 'GIF' : isVideo ? 'Video' : 'Photo';
      renderedMessage = (
        <View style={styles.mediaMessage}>
          <Show
            when={isGif}
            fallback={
              isVideo ? (
                <FastImage
                  source={require('@images/common/video-icon.webp')}
                  style={styles.mediaReplyIcon}
                />
              ) : (
                <FastImage
                  source={require('@images/common/image-icon.webp')}
                  style={styles.mediaReplyIcon}
                />
              )
            }
          >
            <FastImage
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
  }

  const isViewOnce =
    message.type === 'media' && !!message.content[0]?.isViewOnce;

  return (
    <Pressable
      style={[
        styles.wrapper,
        isSentBySelf ? styles.selfBubbleWrapper : styles.otherUserBubbleWrapper,
      ]}
      onPress={onPressReply}
    >
      <View style={styles.textContentWrapper}>
        <StyledText style={styles.name} variant="b2-m">
          {senderName}
        </StyledText>
        {renderedMessage}
      </View>
      <Show when={!!contentUrl && !isViewOnce}>
        <Show
          when={!isGif}
          fallback={
            <View style={styles.media}>
              <GiphyMediaView
                autoPlay
                media={{ id: gifId! }}
                renditionType={GiphyRendition.DownsizedStill}
                resizeMode={ResizeMode.Cover}
                style={styles.gif}
              />
              <View style={styles.gifCover} />
            </View>
          }
        >
          <FastImage
            resizeMode="cover"
            // recyclingKey={contentUrl}
            style={styles.media}
            source={{
              uri: contentUrl ?? '',
            }}
          />
        </Show>
      </Show>
    </Pressable>
  );
};

export default BubbleReplyTag;
