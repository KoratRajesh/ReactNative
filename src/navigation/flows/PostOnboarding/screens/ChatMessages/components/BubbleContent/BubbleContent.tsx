import { ReactNode, useRef } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import {
  GiphyMediaView,
  GiphyRendition,
  ResizeMode,
} from '@giphy/react-native-sdk';

import Hyperlink from 'react-native-hyperlink';

import BubbleReplyTag from '../BubbleReplyTag';
import { PlayIcon, Show, StyledText } from '@components';

import { getGifId } from '@utils';

import styles from './styles';
import { colors, dimensions } from '@foundation';
// import { getLinkPreview } from 'link-preview-js';
import type { GifProps, Props } from './types';
import type { ReplyMediaMessage, ReplyTextMessage } from '@types';
///TODO  ADD recycling key
const BubbleContent = ({ message, otherUserName, selfId }: Props) => {
  // TODO: Handle messages based on `sendStatus` key.
  let renderedMessage: ReactNode | null = null;

  if (message.type === 'clickableLink') {
    renderedMessage = (
      <View
        style={{
          gap: 12,
        }}
      >
        {message.images && message.images.length > 0 ? (
          <FastImage
            resizeMode="cover"
            style={styles.media}
            source={{
              uri: message.images[0].url,
              cache: 'immutable',
              priority: 'high',
            }}
          />
        ) : null}
        {message.content ? (
          <Hyperlink linkDefault linkStyle={{ color: colors.blueTypo }}>
            <StyledText
              variant="b2-m"
              style={[
                styles.text,
                {
                  // left: message.senderId === selfId ? 4 : -4,
                  // right: message.senderId === selfId ? 0 : 4,
                  alignSelf:
                    message.senderId === selfId ? 'flex-end' : 'flex-start',
                },
              ]}
            >
              {message.content}
            </StyledText>
          </Hyperlink>
        ) : null}
      </View>
    );
    return (
      <View style={[styles.contentWrapper, styles.textContentWrapper]}>
        {renderedMessage}
      </View>
    );
  }
  if (message.content && message.content.length >= 0) {
    switch (message.type) {
      case 'text':
      case 'textReply': {
        renderedMessage = (
          <Hyperlink linkDefault linkStyle={{ color: colors.blueTypo }}>
            <StyledText
              variant="b2-m"
              style={[
                styles.text,
                {
                  // left: message.senderId === selfId ? 4 : -4,
                  // right: message.senderId === selfId ? 0 : 4,
                  alignSelf:
                    message.senderId === selfId ? 'flex-end' : 'flex-start',
                },
              ]}
            >
              {message.content}
            </StyledText>
          </Hyperlink>
        );
        break;
      }
      case 'media':
      case 'mediaReply': {
        const messageContent = message.content[0];
        switch (messageContent.type) {
          case 'gif': {
            const gifId = getGifId(messageContent.url);
            renderedMessage = <Gif id={gifId} />;
            break;
          }
          case 'image': {
            renderedMessage = (
              <FastImage
                resizeMode="cover"
                style={styles.media}
                source={{
                  uri: messageContent.url,
                  cache: 'immutable',
                  priority: 'high',
                }}
              />
            );
            break;
          }
          case 'video': {
            renderedMessage = (
              <>
                <FastImage
                  resizeMode="cover"
                  style={styles.media}
                  source={{
                    uri: messageContent.thumbnailUrl,
                    cache: 'immutable',
                  }}
                />
                <View style={[styles.media, styles.videoOverlay]}>
                  <PlayIcon color={colors.white} size={dimensions[13]} />
                </View>
              </>
            );
            break;
          }
        }
        break;
      }
      case 'matchUserAction': {
        const compliment = message.meta.matchUserActions.compliments[0];
        renderedMessage = (
          <View style={{ flexDirection: 'column', gap: 8 }}>
            <Show
              when={compliment.section !== 'PROMPTS'}
              fallback={
                <View style={styles.promptsView}>
                  <FastImage
                    source={require('@images/common/quoteBlue.webp')}
                    style={styles.quotes}
                  />
                  <StyledText
                    style={[styles.text, { color: colors.onyxBlue }]}
                    variant="b2-m"
                  >
                    {compliment.complimentedOnAsset.meta?.prompt}
                  </StyledText>
                  <StyledText style={styles.text} variant="h4">
                    {compliment.complimentedOnAsset.meta?.bio}
                  </StyledText>
                </View>
              }
            >
              <>
                <FastImage
                  resizeMode="contain"
                  style={styles.complimentAsset}
                  source={{
                    uri: compliment.complimentedOnAsset.url?.replace(
                      '.mp4',
                      '.webp'
                    ),
                  }}
                />
                <Show
                  when={!!compliment.complimentedOnAsset.url?.endsWith('.mp4')}
                >
                  <View style={styles.playIcon}>
                    <PlayIcon color={colors.black} size={dimensions[13]} />
                  </View>
                </Show>
              </>
            </Show>
            <StyledText style={styles.text} variant="b2-m">
              {compliment.message}
            </StyledText>
          </View>
        );
      }
    }
  }

  const isSentBySelf = message.senderId === selfId;

  let repliedToMessageSenderName = '';
  const isReplyVisible =
    message.type === 'mediaReply' ||
    (message.type === 'textReply' && !message.reply.isDeleted);
  if (isReplyVisible) {
    repliedToMessageSenderName =
      message.reply.senderId === selfId ? 'You' : otherUserName;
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
        autoPlay
        media={{ id }}
        renditionType={GiphyRendition.FixedWidth}
        resizeMode={ResizeMode.Contain}
        style={styles.gif}
      />
      <View style={styles.gifCover} />
    </Pressable>
  );
};

export default BubbleContent;
