import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  View,
} from 'react-native';
import { CommonInsightsFooter, GenericFooter } from '../PovFooter';
import type {
  Compliment,
  ComplimentSections,
  ReplyMediaMessage,
  ReplyTextMessage,
} from '@types';
import type { GifProps, Props } from './types';
import { PlayIcon, Show, StyledText } from '@components';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { colors, dimensions, gridSystem } from '@foundation';

import BubbleReplyTag from '../BubbleReplyTag';
import { CommonCompliment } from './components';
import FastImage from 'react-native-fast-image';
import { GiphyMediaView } from '@giphy/react-native-sdk';
import Hyperlink from 'react-native-hyperlink';
import { UpdateMode } from 'realm';
import { getGifId } from '@utils';
import { getLinkPreview } from 'link-preview-js';
import styles from './styles';
import { useAuth } from '@hooks';
import { useRealm } from '@realm/react';

const getComplimentUrl = (
  version: number,
  compliment: Compliment,
  section: ComplimentSections
) => {
  if (version == 0) {
    return {
      url: compliment.complimentedOnAsset.url ?? '',
      isVideo: compliment.complimentedOnAsset.contentType === 'video',
    };
  } else {
    switch (section) {
      case 'ARTISTS':
        return { url: compliment.meta?.artists?.url ?? '', isVideo: false };
      case 'WATCHLIST':
        return { url: compliment.meta?.watchlist?.url ?? '', isVideo: false };
      case 'PHOTO_DUMP':
        return { url: compliment.meta?.photoDump?.url ?? '', isVideo: false };
      case 'UGC_MEMES':
        return {
          url: compliment.meta?.ugcMemes?.thumbnailUrl ?? '',
          isVideo: compliment.meta?.ugcMemes?.contentType === 'video',
        };
      default:
        return { url: '', isVideo: false };
    }
  }
};

///TODO  ADD recycling key
const BubbleContent = ({
  message,
  otherUserName,
  selfId,
  onGenerateLinkPreview,
  matchProfilePhoto,
  onPressReply,
  onPressResend,
  isMessageResending,
}: Props) => {
  // TODO: Handle messages based on `sendStatus` key.
  let renderedMessage: ReactNode | null = null;
  const [linkPreviewData, setLinkPreviewData] = useState<{
    url: string;
    linkTitle: string;
    siteName: string;
    linkDesc: string;
    linkImg: string;
    linkFavicon: string | undefined;
  }>();

  const [imageSize, setImageSize] = useState<{ height: number; width: number }>(
    { height: 0, width: 0 }
  );

  const imageSizeRead = useRef(false);

  const [isResending, setIsResending] = useState(false);

  const [aspectRatio, setAspectRatio] = useState(0);
  const authToken = useAuth((auth) => auth.token);

  useEffect(() => {
    console.log('message resending', isMessageResending);
    if (!isMessageResending) setIsResending(isMessageResending);
  }, [isMessageResending]);

  useEffect(() => {
    if (message.type === 'text') {
      if (message.linkPreviewInfo) {
        const previewData = message.linkPreviewInfo;
        setLinkPreviewData({
          url: previewData.url,
          linkDesc: previewData.linkDesc,
          linkFavicon: previewData.linkFavicon,
          linkImg: previewData.linkImg,
          linkTitle: previewData.linkTitle,
          siteName: previewData.siteName,
        });
      } else {
        getLinkPreview(message.content, {
          headers: {
            'user-agent': 'googlebot',
          },
        })
          .then((data) => {
            const linkPreviewData = {
              url: data.url,
              linkTitle: data.title ? data.title : undefined,
              siteName: data.siteName,
              linkDesc: data.description ? data.description : undefined,
              linkImg:
                data.images && data.images.length > 0
                  ? data.images.find(function (element) {
                      return (
                        element.includes('.png') ||
                        element.includes('.jpg') ||
                        element.includes('.jpeg')
                      );
                    })
                  : undefined,
              linkFavicon:
                data.favicons && data.favicons.length > 0
                  ? data.favicons[data.favicons.length - 1]
                  : undefined,
            };
            setLinkPreviewData(linkPreviewData);
            const newMessage = {
              ...message,
              linkPreviewInfo: linkPreviewData,
            };

            onGenerateLinkPreview(newMessage);
          })
          .catch(() => {
            setLinkPreviewData(undefined);
          });
      }
    } else {
      setLinkPreviewData(undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onGenerateLinkPreview]);

  // Function to split and highlight text
  const highlightText = (text: string) => {
    // Regular expressions for email and phone number

    const phoneRegex = /\b(?:\d{1,3}[-.]?){2,}\d{4,}\b/g;
    const emailRegex = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z|a-z]{2,}\b/gi;
    // Find all matches

    const phoneMatches = text.match(phoneRegex) || [];
    const emailMatches = text.match(emailRegex) || [];
    // Combine matches and sort by index
    const allMatches = [...emailMatches, ...phoneMatches].sort(
      (a, b) => text.indexOf(a) - text.indexOf(b)
    );

    // Split text into segments
    let lastIndex = 0;
    const segments = [] as React.JSX.Element[];

    allMatches.forEach((match) => {
      const offset = text.indexOf(match, lastIndex);
      segments.push(
        <StyledText variant="b2-m">{text.slice(lastIndex, offset)}</StyledText>
      );
      segments.push(
        <Pressable
          onPress={() => {
            if (match.match(phoneRegex)) {
              Linking.openURL(`tel:${match}`);
            }
          }}
        >
          <StyledText key={offset} style={styles.highlighted} variant="b2-m">
            {match}
          </StyledText>
        </Pressable>
      );
      lastIndex = offset + match.length;
    });

    segments.push(
      <StyledText variant="b2-m">{text.slice(lastIndex)}</StyledText>
    );
    return segments;
  };

  const realm = useRealm();

  const messageObject = realm
    .objects('ChatMessageMedia')
    .filtered('messageId == $0', message.messageId);

  useEffect(() => {
    if (messageObject.length > 0 && !imageSizeRead.current) {
      imageSizeRead.current = true;
      const object = messageObject[0];
      const { height, width } = object;
      setImageSize({ height: object.height, width: object.width });
      if (height != 0 && width != 0) setAspectRatio(width / height);
    }
  }, [messageObject]);

  const saveImageSizeToDb = ({ height, width }) => {
    realm.write(() => {
      realm.create(
        'ChatMessageMedia',
        {
          messageId: message.messageId,
          height,
          width,
        },
        UpdateMode.Never
      );
    });
  };

  if (message.type === 'clickableLink') {
    renderedMessage = (
      <View
        style={{
          gap: 12,
        }}
      >
        {message.images && message.images.length > 0 ? (
          <FastImage
            resizeMode="contain"
            source={{
              uri: message.images[0].url,
            }}
            style={
              imageSize.height > 0 && aspectRatio != 0
                ? {
                    width:
                      imageSize.height > imageSize.width
                        ? gridSystem.nestedGrid.getWidthByColumns(5)
                        : gridSystem.nestedGrid.getWidthByColumns(5),
                    height:
                      (imageSize.height > imageSize.width
                        ? gridSystem.nestedGrid.getWidthByColumns(5)
                        : gridSystem.nestedGrid.getWidthByColumns(5)) *
                      (1 / aspectRatio),
                    borderRadius: 12,
                    overflow: 'hidden',
                  }
                : styles.media
            }
            onLoad={(event) => {
              setImageSize({
                height: event.nativeEvent.height,
                width: event.nativeEvent.width,
              });
              setAspectRatio(
                event.nativeEvent.width / event.nativeEvent.height
              );
              if (messageObject.length <= 0) {
                saveImageSizeToDb({
                  height: event.nativeEvent.height,
                  width: event.nativeEvent.width,
                });
              }
            }}
          />
        ) : null}
        {message.content ? (
          <Hyperlink linkDefault linkStyle={{ color: colors.primary.yaleBlue }}>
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
          <>
            {message.type === 'text' ? (
              <Show when={!!linkPreviewData?.linkImg}>
                <Pressable
                  style={{
                    gap: 8,
                  }}
                  onPress={() => {
                    if (linkPreviewData) Linking.openURL(linkPreviewData?.url);
                  }}
                >
                  {linkPreviewData?.linkImg ? (
                    <FastImage
                      resizeMode="contain"
                      source={{
                        uri: linkPreviewData?.linkImg,
                      }}
                      style={
                        imageSize.height > 0 && aspectRatio != 0
                          ? {
                              width:
                                imageSize.height > imageSize.width
                                  ? gridSystem.nestedGrid.getWidthByColumns(5)
                                  : gridSystem.nestedGrid.getWidthByColumns(5),
                              height:
                                (imageSize.height > imageSize.width
                                  ? gridSystem.nestedGrid.getWidthByColumns(5)
                                  : gridSystem.nestedGrid.getWidthByColumns(
                                      5
                                    )) *
                                (1 / aspectRatio),
                              borderRadius: 12,
                              overflow: 'hidden',
                            }
                          : styles.media
                      }
                      onLoad={(event) => {
                        setImageSize({
                          height: event.nativeEvent.height,
                          width: event.nativeEvent.width,
                        });
                        setAspectRatio(
                          event.nativeEvent.width / event.nativeEvent.height
                        );
                        if (messageObject.length <= 0) {
                          imageSizeRead.current = true;

                          saveImageSizeToDb({
                            height: event.nativeEvent.height,
                            width: event.nativeEvent.width,
                          });
                        }
                      }}
                    />
                  ) : null}
                  <View
                    style={{
                      backgroundColor:
                        selfId === message.senderId
                          ? colors.monoVariants.chillGrey_1
                          : colors.greenShades.matchRecCard,
                      padding: 8,
                      borderRadius: 8,
                      overflow: 'hidden',
                    }}
                  >
                    <Show
                      when={
                        !!linkPreviewData?.siteName &&
                        !linkPreviewData.linkTitle
                      }
                    >
                      <StyledText
                        style={{
                          color: colors.typography.onyx,
                        }}
                      >
                        {linkPreviewData?.siteName}
                      </StyledText>
                    </Show>
                    <Show when={!!linkPreviewData?.linkTitle}>
                      <StyledText numberOfLines={2} variant="b2-m">
                        {linkPreviewData?.linkTitle}
                      </StyledText>
                    </Show>
                    <Show when={!!linkPreviewData?.linkDesc}>
                      <StyledText
                        numberOfLines={2}
                        variant="b2"
                        style={{
                          color: colors.typography.onyx,
                        }}
                      >
                        {linkPreviewData?.linkDesc}
                      </StyledText>
                    </Show>
                    <View
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        bottom: 0,
                        width: 2,
                        backgroundColor: colors.primary.yaleBlue,
                      }}
                    />
                  </View>
                </Pressable>
              </Show>
            ) : null}
            <Hyperlink
              linkDefault
              linkStyle={{ color: colors.primary.yaleBlue }}
            >
              <StyledText
                variant="b2-m"
                style={[
                  styles.text,
                  {
                    // left: message.senderId === selfId ? 4 : -4,
                    // right: message.senderId === selfId ? 0 : 4,
                    alignSelf:
                      message.senderId === selfId ? 'flex-start' : 'flex-start',
                  },
                ]}
              >
                {highlightText(message.content)}
              </StyledText>
            </Hyperlink>
          </>
        );
        break;
      }
      case 'media':
      case 'mediaReply': {
        const messageContent = message.content[0];
        switch (messageContent.type) {
          case 'gif': {
            const gifId = getGifId(messageContent.url);
            renderedMessage = <Gif id={gifId} messageId={message.messageId} />;
            break;
          }
          case 'image': {
            if (!messageContent.previewUrl.includes('http')) {
              renderedMessage = (
                <View>
                  <Image
                    blurRadius={25}
                    resizeMode="cover"
                    source={{
                      uri:
                        messageContent.previewUrl.length > 0 &&
                        messageContent.previewUrl.includes('http')
                          ? messageContent.previewUrl
                          : messageContent.localPath,

                      headers: {
                        Authorization: authToken ?? '',
                      },
                    }}
                    style={
                      imageSize.height > 0 && aspectRatio != 0
                        ? {
                            width:
                              imageSize.height > imageSize.width
                                ? gridSystem.nestedGrid.getWidthByColumns(5)
                                : gridSystem.nestedGrid.getWidthByColumns(5),
                            height: Math.min(
                              430,
                              Math.max(
                                60,
                                (imageSize.height > imageSize.width
                                  ? gridSystem.nestedGrid.getWidthByColumns(5)
                                  : gridSystem.nestedGrid.getWidthByColumns(
                                      5
                                    )) *
                                  (1 / aspectRatio)
                              )
                            ),
                            overflow: 'hidden',
                            borderRadius: 12,
                          }
                        : styles.media
                    }
                    onLoad={(event) => {
                      setImageSize({
                        height: event.nativeEvent.source.height,
                        width: event.nativeEvent.source.width,
                      });
                      setAspectRatio(
                        event.nativeEvent.source.width /
                          event.nativeEvent.source.height
                      );
                      if (messageObject.length <= 0) {
                        imageSizeRead.current = true;

                        saveImageSizeToDb({
                          height: event.nativeEvent.source.height,
                          width: event.nativeEvent.source.width,
                        });
                      }
                    }}
                  />
                  <Pressable
                    style={{
                      position: 'absolute',
                      width: '100%',
                      top:
                        Math.min(
                          430,
                          Math.max(
                            60,
                            (imageSize.height > imageSize.width
                              ? gridSystem.nestedGrid.getWidthByColumns(5)
                              : gridSystem.nestedGrid.getWidthByColumns(5)) *
                              (1 / aspectRatio)
                          )
                        ) /
                          2 -
                        12,
                      alignItems: 'center',
                    }}
                    onPress={() => {
                      if (onPressResend) {
                        onPressResend();
                      }
                      setIsResending(true);
                    }}
                  >
                    <Show
                      fallback={<ActivityIndicator size={24} />}
                      when={!isResending}
                    >
                      <FastImage
                        source={require('@images/chat-screen/retry-send.webp')}
                        style={{
                          height: 24,
                          width: 24,
                        }}
                      />
                    </Show>
                  </Pressable>
                </View>
              );
              break;
            }
            renderedMessage = (
              <FastImage
                resizeMode="cover"
                source={{
                  uri:
                    messageContent.previewUrl.length > 0 &&
                    messageContent.previewUrl.includes('http')
                      ? messageContent.previewUrl
                      : messageContent.localPath,

                  headers: {
                    Authorization: authToken ?? '',
                  },
                }}
                style={
                  imageSize.height > 0 && aspectRatio != 0
                    ? {
                        width:
                          imageSize.height > imageSize.width
                            ? gridSystem.nestedGrid.getWidthByColumns(5)
                            : gridSystem.nestedGrid.getWidthByColumns(5),
                        height: Math.min(
                          430,
                          Math.max(
                            60,
                            (imageSize.height > imageSize.width
                              ? gridSystem.nestedGrid.getWidthByColumns(5)
                              : gridSystem.nestedGrid.getWidthByColumns(5)) *
                              (1 / aspectRatio)
                          )
                        ),
                        overflow: 'hidden',
                        borderRadius: 12,
                      }
                    : styles.media
                }
                onLoad={(event) => {
                  setImageSize({
                    height: event.nativeEvent.height,
                    width: event.nativeEvent.width,
                  });
                  setAspectRatio(
                    event.nativeEvent.width / event.nativeEvent.height
                  );
                  if (messageObject.length <= 0) {
                    imageSizeRead.current = true;

                    saveImageSizeToDb({
                      height: event.nativeEvent.height,
                      width: event.nativeEvent.width,
                    });
                  }
                }}
              />
            );
            break;
          }
          case 'video': {
            renderedMessage = (
              <>
                <FastImage
                  resizeMode="contain"
                  source={{
                    uri: messageContent.thumbnailUrl,
                  }}
                  style={
                    imageSize.height > 0 && aspectRatio != 0
                      ? {
                          width:
                            imageSize.height > imageSize.width
                              ? gridSystem.nestedGrid.getWidthByColumns(5)
                              : gridSystem.nestedGrid.getWidthByColumns(5),
                          height:
                            (imageSize.height > imageSize.width
                              ? gridSystem.nestedGrid.getWidthByColumns(5)
                              : gridSystem.nestedGrid.getWidthByColumns(5)) *
                            (1 / aspectRatio),
                          borderRadius: 12,
                        }
                      : styles.media
                  }
                  onLoad={(event) => {
                    setImageSize({
                      height: event.nativeEvent.height,
                      width: event.nativeEvent.width,
                    });
                    setAspectRatio(
                      event.nativeEvent.width / event.nativeEvent.height
                    );
                    if (messageObject.length <= 0) {
                      imageSizeRead.current = true;

                      saveImageSizeToDb({
                        height: event.nativeEvent.height,
                        width: event.nativeEvent.width,
                      });
                    }
                  }}
                />
                <View style={[styles.media, styles.videoOverlay]}>
                  <PlayIcon color={colors.common.white} size={dimensions[13]} />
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
        const aspectRatios = {
          ARTISTS: 1,
          PHOTO_DUMP: 3 / 4,
          POV_MEMES: 1,
          PROMPTS: 3 / 4,
          WATCHLIST: 1 / 1.5,
          UGC_MEMES: 1,
        };
        let renderedMedia: ReactNode = null;
        let renderedFooter: ReactNode = null;
        const { url, isVideo } = getComplimentUrl(
          compliment.version ?? 0,
          compliment,
          compliment.section
        );

        switch (compliment.section) {
          case 'ARTISTS':
          case 'WATCHLIST':
          case 'PHOTO_DUMP':
          case 'UGC_MEMES':
            renderedMedia = (
              <CommonCompliment
                assetAspectRatio={aspectRatios[compliment.section]}
                isVideo={isVideo}
                url={url}
              />
            );
            break;
          case 'PROMPTS':
            renderedMedia = (
              <View style={styles.promptsView}>
                <FastImage
                  source={require('@images/common/quoteBlue.webp')}
                  style={styles.quotes}
                />
                <StyledText
                  style={[styles.text, { color: colors.typography.onyx }]}
                  variant="b2-m"
                >
                  {compliment.version == 0
                    ? compliment.complimentedOnAsset.meta?.prompt
                    : compliment.meta?.prompts?.prompt}
                </StyledText>
                <StyledText style={styles.text} variant="h4">
                  {compliment.version == 0
                    ? compliment.complimentedOnAsset.meta?.bio
                    : compliment.meta?.prompts?.bio}
                </StyledText>
              </View>
            );
            break;
          case 'POV_MEMES': {
            let url = '';
            let isVideo = false;
            switch (compliment.meta?.povMemes?.cardType) {
              case 'common_insights':
                url =
                  compliment.version === 0
                    ? compliment.complimentedOnAsset.url ?? ''
                    : compliment.meta?.povMemes?.commonInsights?.thumbnailUrl ??
                      '';
                isVideo =
                  compliment.version === 0
                    ? compliment.complimentedOnAsset.contentType === 'video'
                    : compliment.meta?.povMemes?.commonInsights?.contentType ===
                      'video';
                renderedFooter = (
                  <CommonInsightsFooter
                    matchProfilePhoto={matchProfilePhoto ?? ''}
                    variant="blue"
                    prompt={
                      compliment.meta?.povMemes?.commonInsights?.prompt ?? ''
                    }
                  />
                );
                break;
              case 'schmooze_predicts':
                url =
                  compliment.version === 0
                    ? compliment.complimentedOnAsset.url ?? ''
                    : compliment.meta?.povMemes?.schmoozePredicts
                        ?.thumbnailUrl ?? '';
                isVideo =
                  compliment.version === 0
                    ? compliment.meta?.povMemes?.schmoozePredicts
                        ?.contentType === 'video'
                    : false;

                renderedFooter = (
                  <GenericFooter
                    prompt={
                      compliment.meta?.povMemes?.schmoozePredicts?.prompt ?? ''
                    }
                  />
                );
                break;
              default:
                break;
            }
            renderedMedia = (
              <Show
                when={compliment.meta?.povMemes?.cardType !== 'compatible_tags'}
              >
                <>
                  <CommonCompliment
                    assetAspectRatio={aspectRatios[compliment.section]}
                    isVideo={isVideo ?? false}
                    url={url ?? ''}
                  />
                  {compliment.version !== 0 ? renderedFooter : null}
                </>
              </Show>
            );
            break;
          }

          default:
            break;
        }
        renderedMessage = (
          <View style={{ gap: 8 }}>
            {renderedMedia}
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
          onPressReply={onPressReply}
        />
      </Show>
      {renderedMessage}
    </View>
  );
};

const Gif = ({ id, messageId }: GifProps) => {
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
  const gifURL = `https://media.giphy.com/media/${id}/giphy.gif`;
  const [imageSize, setImageSize] = useState<{ height: number; width: number }>(
    { height: 0, width: 0 }
  );

  const realm = useRealm();
  const imageSizeRead = useRef(false);

  const [aspectRatio, setAspectRatio] = useState(0);

  const messageObject = realm
    .objects('ChatMessageMedia')
    .filtered('messageId == $0', messageId);

  const saveImageSizeToDb = ({ height, width }) => {
    realm.write(() => {
      realm.create(
        'ChatMessageMedia',
        {
          messageId: messageId,
          height,
          width,
        },
        UpdateMode.Never
      );
    });
  };

  useEffect(() => {
    if (messageObject.length > 0 && !imageSizeRead.current) {
      imageSizeRead.current = true;
      const object = messageObject[0];
      const { height, width } = object;
      setImageSize({ height: object.height, width: object.width });
      if (height != 0 && width != 0) setAspectRatio(width / height);
    }
  }, [messageObject]);

  return (
    <Pressable onPress={playGif}>
      <FastImage
        resizeMode="contain"
        source={{
          uri: gifURL,
          cache: 'immutable',
          priority: 'high',
        }}
        style={
          aspectRatio === 0
            ? styles.media
            : {
                width:
                  imageSize.height > imageSize.width
                    ? gridSystem.nestedGrid.getWidthByColumns(5)
                    : gridSystem.nestedGrid.getWidthByColumns(5),
                height:
                  gridSystem.nestedGrid.getWidthByColumns(5) *
                  (1 / aspectRatio),
                borderRadius: 14,
                overflow: 'hidden',
              }
        }
        onLoad={(event) => {
          setImageSize({
            height: event.nativeEvent.height,
            width: event.nativeEvent.width,
          });
          setAspectRatio(event.nativeEvent.width / event.nativeEvent.height);
          if (messageObject.length <= 0) {
            imageSizeRead.current = true;

            saveImageSizeToDb({
              height: event.nativeEvent.height,
              width: event.nativeEvent.width,
            });
          }
        }}
      />
      <View style={styles.gifCover} />
    </Pressable>
  );
};

export default BubbleContent;
