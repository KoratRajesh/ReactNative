import { AnalyticsManager, EventEnum } from '@managers';
import {
  BioReply,
  CommonCompliment,
  PersonalityInsightMsgCard,
} from './components';
// import { CommonInsightsFooter, GenericFooter } from '../PovFooter';
import { PlayIcon, Show, StyledText, ViewOnceIcon } from '@components';
import { borderRadii, colors, dimensions, gridSystem } from '@foundation';
import { useAuth, useLinkPreviewData } from '@hooks';
import type {
  Compliment,
  ComplimentSections,
  Media,
  ReplyMediaMessage,
  ReplyTextMessage,
} from '@types';
import React, {
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Linking, Platform, Pressable, View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import { useRealm } from '@realm/react';
import { getGifId } from '@utils';
import { Image } from 'react-native';
import Hyperlink from 'react-native-hyperlink';
import { UpdateMode } from 'realm';
import BubbleReplyTag from '../BubbleReplyTag';
import GifComponent from '../Gif';
import styles from './styles';
import type { Props } from './types';
import MediaAlbum from '../MediaAlbum/MediaAlbum';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../UserSentMessage/types';
const CHAT_BUBBLE_WIDTH = gridSystem.nestedGrid.getWidthByColumns(5);
const aspectRatios = {
  ARTISTS: 1,
  PHOTO_DUMP: 3 / 4,
  POV_MEMES: 1,
  PROMPTS: 3 / 4,
  WATCHLIST: 1,
  UGC_MEMES: 1,
  BIO: 3 / 4,
};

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
        return {
          url: compliment.meta?.photoDump?.url ?? '',
          isVideo: false,
          caption: compliment.meta?.photoDump?.caption ?? '',
        };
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
  // matchProfilePhoto,
  onPressReply,
  onPressPOVReply,
  isCommunityChat,
}: Props) => {
  // TODO: Handle messages based on `sendStatus` key.
  let renderedMessage: ReactNode | null = null;
  const realm = useRealm();
  const navigation = useNavigation<NavigationProp>();

  const [imageSize, setImageSize] = useState<{ height: number; width: number }>(
    { height: 0, width: 0 }
  );

  const imageSizeRead = useRef(false);

  const [aspectRatio, setAspectRatio] = useState(0);
  const authToken = useAuth((auth) => auth.token);

  const { data: linkData } = useLinkPreviewData({
    message,
    onGenerateLinkPreview,
    isCommunityChat,
  });

  // Function to split and highlight text
  const highlightText = useCallback(
    (text: string) => {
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
          <StyledText variant="b2-m">
            {text.slice(lastIndex, offset)}
          </StyledText>
        );
        segments.push(
          <Pressable
            onPress={() => {
              if (match.match(phoneRegex)) {
                if (isCommunityChat) return;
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
    },
    [isCommunityChat]
  );

  const messageObject = realm
    .objects('ChatMessageMedia')
    .filtered('messageId == $0', message.messageId);

  const getUrlWithoutCloudinary = useCallback((url: string) => {
    return url;
  }, []);

  const handleImageLoad = useCallback(
    (event, setImageSize, setAspectRatio, saveImageSizeToDb) => {
      const { width, height } = event.nativeEvent;
      setImageSize({ width, height });
      setAspectRatio(width / height);

      if (messageObject.length <= 0) {
        imageSizeRead.current = true;
        saveImageSizeToDb({ width, height });
      }
    },
    [messageObject.length]
  );

  const renderBase64Image = useCallback(
    (messageContent, imageSize, aspectRatio, onLoad) => {
      return (
        <FastImage
          resizeMode="cover"
          source={{
            uri: `data:image/png;base64,${messageContent.base64}`,
          }}
          style={
            imageSize.height > 0 && aspectRatio !== 0
              ? {
                  aspectRatio,
                  width: '100%',
                  overflow: 'hidden',
                  borderRadius: 12,
                }
              : styles.media
          }
          onLoad={onLoad}
        />
      );
    },
    []
  );

  const renderFastImage = useCallback(
    (messageContent, imageSize, aspectRatio, onLoad) => {
      const square = imageSize.height === imageSize.width;
      const landscap = imageSize.width > imageSize.height;
      return (
        <FastImage
          resizeMode="cover"
          source={{
            uri: messageContent.thumbnailUrl
              ? getUrlWithoutCloudinary(messageContent.thumbnailUrl)
              : getUrlWithoutCloudinary(messageContent.url),
            // headers: { Authorization: authToken ?? '' },
          }}
          style={
            imageSize.height > 0 && aspectRatio !== 0
              ? Platform.OS === 'ios'
                ? {
                    height: Math.min(
                      imageSize.height,
                      square ? 260 : landscap ? 200 : 400
                    ),
                    width: landscap ? 280 : 260,
                    overflow: 'hidden',
                    borderRadius: 12,
                  }
                : {
                    aspectRatio,
                    width: '100%',
                    overflow: 'hidden',
                    borderRadius: 12,
                  }
              : styles.media
          }
          onLoad={onLoad}
        />
      );
    },
    [getUrlWithoutCloudinary]
  );
  const isSentBySelf = useMemo(
    () => message.senderId === selfId,
    [message.senderId, selfId]
  );

  const renderViewOnceContent = useCallback(
    (_messageContent: Media, type: 'Photo' | 'Video') => {
      const isOpened = !!message.viewOnceOpenedAt;
      return (
        <View style={styles.viewOnceWrapper}>
          <ViewOnceIcon isOpened={isOpened} size={20} />
          <StyledText
            variant="b2-m"
            style={{
              color: isOpened
                ? colors.typography.tDisabled
                : colors.typography.vampireBlack,
            }}
          >
            {isOpened ? 'Opened' : type}
          </StyledText>
        </View>
      );
    },
    [message.viewOnceOpenedAt]
  );

  const isReplyVisible = useMemo(
    () =>
      message.type === 'mediaReply' ||
      (message.type === 'textReply' && !message.reply.isDeleted) ||
      message.type === 'povReply',
    [message]
  );
  const repliedToMessageSenderName = useMemo(() => {
    if (!isReplyVisible) return '';
    return message.type === 'povReply'
      ? 'Schmooze'
      : message.reply.senderId === selfId
      ? 'You'
      : message.reply.senderMeta
      ? message.reply.senderMeta.handle
      : otherUserName;
  }, [isReplyVisible, message, selfId, otherUserName]);

  useEffect(() => {
    if (messageObject.length > 0 && !imageSizeRead.current) {
      imageSizeRead.current = true;
      const object = messageObject[0];
      const { height, width } = object;
      const h = height as number;
      const w = width as number;
      setImageSize({ height: h, width: w });
      if (height != 0 && width != 0) setAspectRatio(w / h);
    }
  }, [messageObject]);

  const saveImageSizeToDb = useCallback(
    ({ height, width }) => {
      realm.write(() => {
        realm.create(
          'ChatMessageMedia',
          {
            messageId: message.messageId,
            height: height || 1,
            width: width || 0,
          },
          UpdateMode.Modified
        );
      });
    },
    [message.messageId, realm]
  );

  const onLinkClick = useCallback(async (url, text) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Chatroom,
      eventName: 'Message link clicked',
      properties: {
        url,
        text,
      },
    });
    // if (isCommunityChat) return;
    await Linking.openURL(url);
  }, []);
  const onPressReplyPOV = useCallback(() => {
    if (message.type !== 'povReply') return;
    const povMessageId =
      message.type === 'povReply' ? message.meta.povMessageId : '';
    onPressPOVReply(povMessageId, message.meta.memeIndex);
  }, [message, onPressPOVReply]);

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
              uri: getUrlWithoutCloudinary(message.images[0].url),
              headers:
                Platform.OS == 'android'
                  ? { Authorization: authToken ?? '' }
                  : {},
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
          <Hyperlink
            // linkDefault
            linkStyle={{
              color: isCommunityChat
                ? colors.primary.yaleBlue
                : colors.primary.yaleBlue,
            }}
            onPress={onLinkClick}
          >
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
    return <View style={styles.contentWrapper}>{renderedMessage}</View>;
  }
  if (message.content && message.content.length >= 0) {
    switch (message.type) {
      case 'profileSectionReply':
        {
          const { complimentedOnAsset, section, meta } = message.meta;
          let renderedMedia: ReactNode = null;
          switch (section) {
            case 'ARTISTS':
              {
                const artistName = meta?.artists?.name ?? '';
                renderedMedia = (
                  <View
                    style={{
                      borderRadius: borderRadii.sm,
                      overflow: 'hidden',
                      backgroundColor:
                        message.senderId === selfId
                          ? colors.monoVariants.chillGrey_1
                          : colors.greenShades.matchRecCard,
                    }}
                  >
                    <FastImage
                      resizeMode="cover"
                      source={{
                        uri: meta?.artists?.url ?? '',
                      }}
                      style={{
                        aspectRatio: aspectRatios[section],
                        width: '100%',
                      }}
                    />
                    <Show when={artistName.length > 0}>
                      <View
                        style={{
                          height: 34,
                          paddingLeft: 8,
                          justifyContent: 'center',
                        }}
                      >
                        <StyledText
                          style={{ color: colors.typography.onyx }}
                          variant="b2-m"
                        >
                          {artistName}
                        </StyledText>
                      </View>
                    </Show>
                  </View>
                );
              }
              break;
            case 'PHOTO_DUMP': {
              const caption = meta?.photoDump?.caption ?? '';
              renderedMedia = (
                <CommonCompliment
                  assetAspectRatio={aspectRatios[section]}
                  caption={caption}
                  isSelfMessage={message.senderId === selfId}
                  isVideo={false}
                  url={complimentedOnAsset.url ?? ''}
                />
              );
              break;
            }
            case 'WATCHLIST':
            case 'UGC_MEMES':
              renderedMedia = (
                <CommonCompliment
                  assetAspectRatio={aspectRatios[section]}
                  // isVideo={isVideo}
                  isVideo={false}
                  url={complimentedOnAsset.url ?? ''}
                />
              );
              break;
            case 'BIO':
              renderedMedia = (
                <BioReply
                  bio={complimentedOnAsset.meta?.bio}
                  isSelfMessage={message.senderId === selfId}
                  prompt={complimentedOnAsset.meta?.prompt}
                  width={gridSystem.nestedGrid.getWidthByColumns(5)}
                />
              );
              break;
            case 'PROMPTS':
              if (complimentedOnAsset.meta?.prompt?.toLowerCase() === 'bio') {
                renderedMedia = (
                  <BioReply
                    bio={complimentedOnAsset.meta?.bio}
                    isSelfMessage={message.senderId === selfId}
                    prompt={complimentedOnAsset.meta?.prompt}
                    width={gridSystem.nestedGrid.getWidthByColumns(5)}
                  />
                );
              } else {
                renderedMedia = (
                  <View
                    style={[
                      styles.promptsView,
                      {
                        backgroundColor:
                          message.senderId === selfId
                            ? colors.monoVariants.chillGrey_1
                            : colors.greenShades.matchRecCard,
                      },
                    ]}
                  >
                    <FastImage
                      resizeMode="contain"
                      source={require('@images/common/quoteGreen.webp')}
                      style={styles.quotes}
                    />
                    <StyledText
                      style={[styles.text, { color: colors.typography.onyx }]}
                      variant="b2-mi"
                    >
                      {complimentedOnAsset.meta?.prompt}
                    </StyledText>
                    <StyledText style={styles.text} variant="b2-m">
                      {complimentedOnAsset.meta?.bio}
                    </StyledText>
                  </View>
                );
              }
              break;
            case 'POV_MEMES': {
              const url = complimentedOnAsset.url ?? '';
              const povInfo = meta?.povMemes?.schmooze_predicts?.prompt ?? '';
              renderedMedia = (
                <Show when={meta?.povMemes?.card_type !== 'compatible_tags'}>
                  <View
                    style={{
                      borderRadius: borderRadii.sm,
                      overflow: 'hidden',
                      backgroundColor:
                        message.senderId === selfId
                          ? colors.monoVariants.chillGrey_1
                          : colors.greenShades.matchRecCard,
                    }}
                  >
                    <Image
                      blurRadius={50}
                      resizeMode="cover"
                      source={{ uri: url }}
                      style={[
                        styles.complimentAsset,
                        {
                          aspectRatio: aspectRatios[section],
                          position: 'absolute',
                        },
                      ]}
                    />
                    <FastImage
                      resizeMode="contain"
                      source={{
                        uri: url,
                      }}
                      style={{
                        aspectRatio: aspectRatios[section],
                        width: '100%',
                      }}
                    />
                    <Show when={povInfo.length > 0}>
                      <View
                        style={{
                          flex: 1,
                          padding: 8,
                          justifyContent: 'center',
                        }}
                      >
                        <StyledText
                          style={{ color: colors.typography.onyx }}
                          variant="b2-m"
                        >
                          {povInfo}
                        </StyledText>
                      </View>
                    </Show>
                  </View>
                </Show>
              );
              break;
            }
            case 'USER_MEME_INSIGHTS':
              renderedMedia = (
                <PersonalityInsightMsgCard
                  gradient={meta?.userMemeInsights?.gradient}
                  graphic={meta?.userMemeInsights?.graphic}
                  highlightWords={meta?.userMemeInsights?.highlightWords}
                  id={meta?.userMemeInsights?.id}
                  insightText={meta?.userMemeInsights?.insightText}
                  pattern={meta?.userMemeInsights?.pattern}
                  source={meta?.userMemeInsights?.source}
                  isMothersDayInsight={
                    meta?.userMemeInsights?.isMothersDayInsight
                  }
                />
              );
              break;
            case 'USER_INTERESTS':
              {
                const interestsList = meta?.userInterests?.interests ?? [];
                const chipBg =
                  message.senderId === selfId
                    ? colors.common.white
                    : colors.greenShades.gShadesGreen_9;

                const chipTextColor =
                  message.senderId === selfId
                    ? colors.divider.dividerDark
                    : colors.greenShades.gShadesGreen_3;

                const chipBorderColor =
                  message.senderId === selfId
                    ? colors.greenShades.greenDull2
                    : colors.divider.dividerWhiteDiv;

                renderedMedia = (
                  <View
                    style={[
                      styles.interestsWrap,
                      {
                        backgroundColor:
                          message.senderId === selfId
                            ? colors.divider.dividerWhiteDiv
                            : colors.greenShades.matchRecCard,
                      },
                    ]}
                  >
                    <View style={styles.chipWrap}>
                      {interestsList.map((item) => (
                        <View
                          key={item.id}
                          style={[
                            styles.chipInside,
                            {
                              backgroundColor: chipBg,
                              borderColor: chipBorderColor,
                            },
                          ]}
                        >
                          <StyledText
                            style={{ color: chipTextColor }}
                            variant="c1-m"
                          >
                            {item.displayName}
                          </StyledText>
                        </View>
                      ))}
                    </View>
                  </View>
                );
              }
              break;
            default:
              break;
          }
          renderedMessage = (
            <View style={styles.profileSectionReply}>
              {renderedMedia}
              <StyledText
                style={[styles.text, { paddingHorizontal: 4 }]}
                variant="b2-m"
              >
                {message.content}
              </StyledText>
            </View>
          );
        }
        break;
      case 'povReply':
        renderedMessage =
          typeof message.content === 'string' ? (
            <View>
              {typeof message.content === 'string' ? (
                <Hyperlink
                  // linkDefault
                  linkStyle={{
                    color: isCommunityChat
                      ? colors.primary.yaleBlue
                      : colors.primary.yaleBlue,
                  }}
                  onPress={onLinkClick}
                >
                  <StyledText
                    variant="b2-m"
                    style={[
                      styles.text,
                      {
                        // left: message.senderId === selfId ? 4 : -4,
                        // right: message.senderId === selfId ? 0 : 4,
                        alignSelf:
                          message.senderId === selfId
                            ? 'flex-start'
                            : 'flex-start',
                      },
                    ]}
                  >
                    {highlightText(message.content)}
                  </StyledText>
                </Hyperlink>
              ) : null}
            </View>
          ) : null;
        if (typeof message.content !== 'string') {
          const messageContent = message.content[0];
          if (!messageContent) break;
          switch (messageContent.type) {
            case 'gif': {
              const gifId = getGifId(messageContent.url);
              renderedMessage = (
                <GifComponent id={gifId} messageId={message.messageId} />
              );
              break;
            }
            case 'image': {
              renderedMessage = (
                <FastImage
                  resizeMode="cover"
                  source={{
                    uri: getUrlWithoutCloudinary(messageContent.previewUrl),

                    headers:
                      Platform.OS == 'android'
                        ? {
                            Authorization: authToken ?? '',
                          }
                        : {},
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
                            (imageSize.height > imageSize.width
                              ? gridSystem.nestedGrid.getWidthByColumns(5)
                              : gridSystem.nestedGrid.getWidthByColumns(5)) *
                              (1 / aspectRatio)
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
            case 'image/b64': {
              renderedMessage = (
                <FastImage
                  resizeMode="cover"
                  source={{
                    uri: `data:image/png;base64,${messageContent.base64}`,
                    headers:
                      Platform.OS == 'android'
                        ? {
                            Authorization: authToken ?? '',
                          }
                        : {},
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
                            (imageSize.height > imageSize.width
                              ? gridSystem.nestedGrid.getWidthByColumns(5)
                              : gridSystem.nestedGrid.getWidthByColumns(5)) *
                              (1 / aspectRatio)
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
          }
        }
        break;
      case 'text':
      case 'textReply': {
        const linkPreviewData = linkData;
        renderedMessage = (
          <>
            {message.type === 'text' ? (
              <Show when={!!linkPreviewData?.linkImg}>
                <Pressable
                  style={{ gap: 8 }}
                  onPress={() => {
                    if (linkPreviewData) {
                      AnalyticsManager.logEvent({
                        eventName: 'Message link clicked',
                        eventType: EventEnum.Chatroom,
                        properties: {
                          link: linkPreviewData.url ?? '',
                        },
                      });
                      // if (isCommunityChat) return;
                      Linking.openURL(linkPreviewData?.url);
                    }
                  }}
                >
                  {linkPreviewData?.linkImg ? (
                    <Image //removed fast image to fix okhttp3 crash
                      resizeMode="contain"
                      source={{ uri: linkPreviewData?.linkImg }}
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
                        const width =
                          event.nativeEvent?.width || event.source?.width || 0;
                        const height =
                          event.nativeEvent?.height ||
                          event.source?.height ||
                          1;
                        setImageSize({
                          height,
                          width,
                        });
                        setAspectRatio(width / height);
                        if (messageObject.length <= 0) {
                          imageSizeRead.current = true;

                          saveImageSizeToDb({
                            height,
                            width,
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
                      borderRadius: 12,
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
              // linkDefault
              linkStyle={{
                color: isCommunityChat
                  ? colors.primary.yaleBlue
                  : colors.primary.yaleBlue,
              }}
              onPress={onLinkClick}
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
        if (message.content.length > 1) {
          renderedMessage = (
            <MediaAlbum
              content={message.content}
              width={CHAT_BUBBLE_WIDTH}
              onPressItem={(index) => {
                navigation.navigate('MessageMedia', {
                  media: message.content[index],
                  mediaList: message.content,
                  initialIndex: index,
                });
              }}
            />
          );
          break;
        }
        const messageContent = message.content[0];

        switch (messageContent.type) {
          case 'gif': {
            const gifId = getGifId(messageContent.url);
            renderedMessage = (
              <GifComponent id={gifId} messageId={message.messageId} />
            );
            break;
          }

          case 'image': {
            if (messageContent.isViewOnce) {
              renderedMessage = renderViewOnceContent(messageContent, 'Photo');
              break;
            }
            renderedMessage = renderFastImage(
              messageContent,
              imageSize,
              aspectRatio,
              (event) =>
                handleImageLoad(
                  event,
                  setImageSize,
                  setAspectRatio,
                  saveImageSizeToDb
                )
            );
            break;
          }
          case 'image/b64': {
            if (messageContent.isViewOnce) {
              renderedMessage = renderViewOnceContent(messageContent, 'Photo');
              break;
            }
            renderedMessage = renderBase64Image(
              messageContent,
              imageSize,
              aspectRatio,
              (event) =>
                handleImageLoad(
                  event,
                  setImageSize,
                  setAspectRatio,
                  saveImageSizeToDb
                )
            );
            break;
          }

          case 'video': {
            if (messageContent.isViewOnce) {
              renderedMessage = renderViewOnceContent(messageContent, 'Video');
              break;
            }
            renderedMessage = (
              <>
                {renderFastImage(
                  messageContent,
                  imageSize,
                  aspectRatio,
                  (event) =>
                    handleImageLoad(
                      event,
                      setImageSize,
                      setAspectRatio,
                      saveImageSizeToDb
                    )
                )}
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
        let renderedMedia: ReactNode = null;
        // let renderedFooter: ReactNode = null;
        const { url, isVideo } = getComplimentUrl(
          compliment.version ?? 0,
          compliment,
          compliment.section
        );

        switch (compliment.section) {
          case 'USER_INTERESTS':
            {
              const interestsList =
                compliment.meta?.userInterests?.interests ?? [];
              const chipBg =
                message.senderId === selfId
                  ? colors.common.white
                  : colors.greenShades.gShadesGreen_9;

              const chipTextColor =
                message.senderId === selfId
                  ? colors.divider.dividerDark
                  : colors.greenShades.gShadesGreen_3;

              const chipBorderColor =
                message.senderId === selfId
                  ? colors.greenShades.greenDull2
                  : colors.divider.dividerWhiteDiv;

              renderedMedia = (
                <View
                  style={[
                    styles.interestsWrap,
                    {
                      backgroundColor:
                        message.senderId === selfId
                          ? colors.divider.dividerWhiteDiv
                          : colors.greenShades.matchRecCard,
                    },
                  ]}
                >
                  <View style={styles.chipWrap}>
                    {interestsList.map((item) => (
                      <View
                        key={item.id}
                        style={[
                          styles.chipInside,
                          {
                            backgroundColor: chipBg,
                            borderColor: chipBorderColor,
                          },
                        ]}
                      >
                        <StyledText
                          style={{ color: chipTextColor }}
                          variant="c1-m"
                        >
                          {item.displayName}
                        </StyledText>
                      </View>
                    ))}
                  </View>
                </View>
              );
            }
            break;
          case 'ARTISTS':
            {
              const artistName = compliment.meta?.artists?.name ?? '';
              renderedMedia = (
                <View
                  style={{
                    borderRadius: borderRadii.sm,
                    overflow: 'hidden',
                    backgroundColor:
                      message.senderId === selfId
                        ? colors.monoVariants.chillGrey_1
                        : colors.greenShades.matchRecCard,
                  }}
                >
                  <FastImage
                    resizeMode="cover"
                    source={{
                      uri: url,
                    }}
                    style={{
                      aspectRatio: aspectRatios[compliment.section],
                      width: '100%',
                    }}
                  />
                  <Show when={artistName.length > 0}>
                    <View
                      style={{
                        height: 34,
                        paddingLeft: 8,
                        justifyContent: 'center',
                      }}
                    >
                      <StyledText
                        style={{ color: colors.typography.onyx }}
                        variant="b2-m"
                      >
                        {artistName}
                      </StyledText>
                    </View>
                  </Show>
                </View>
              );
            }
            break;
          case 'PHOTO_DUMP': {
            const caption = compliment.meta?.photoDump?.caption ?? '';
            renderedMedia = (
              <CommonCompliment
                assetAspectRatio={aspectRatios[compliment.section]}
                caption={caption}
                isSelfMessage={message.senderId === selfId}
                isVideo={isVideo}
                url={url}
              />
            );
            break;
          }
          case 'WATCHLIST':
          case 'UGC_MEMES':
            renderedMedia = (
              <CommonCompliment
                assetAspectRatio={aspectRatios[compliment.section]}
                isVideo={isVideo}
                url={url}
              />
            );
            break;
          case 'BIO':
            renderedMedia = (
              <BioReply
                isSelfMessage={message.senderId === selfId}
                bio={
                  compliment.version == 0
                    ? compliment.complimentedOnAsset.meta?.bio
                    : compliment.meta?.prompts?.bio
                }
                prompt={
                  compliment.version == 0
                    ? compliment.complimentedOnAsset.meta?.prompt
                    : compliment.meta?.prompts?.prompt
                }
              />
            );
            break;
          case 'PROMPTS':
            if (
              compliment.complimentedOnAsset.meta?.prompt?.toLowerCase() ===
              'bio'
            ) {
              renderedMedia = (
                <BioReply
                  bio={compliment.complimentedOnAsset.meta?.bio}
                  isSelfMessage={message.senderId === selfId}
                  prompt={compliment.complimentedOnAsset.meta?.prompt}
                />
              );
            } else {
              renderedMedia = (
                <View
                  style={[
                    styles.promptsView,
                    {
                      backgroundColor:
                        message.senderId === selfId
                          ? colors.monoVariants.chillGrey_1
                          : colors.greenShades.matchRecCard,
                    },
                  ]}
                >
                  <FastImage
                    resizeMode="contain"
                    source={require('@images/common/quoteGreen.webp')}
                    style={styles.quotes}
                  />
                  <StyledText
                    style={[styles.text, { color: colors.typography.onyx }]}
                    variant="b2-mi"
                  >
                    {compliment.version == 0
                      ? compliment.complimentedOnAsset.meta?.prompt
                      : compliment.meta?.prompts?.prompt}
                  </StyledText>
                  <StyledText style={styles.text} variant="b2-m">
                    {compliment.version == 0
                      ? compliment.complimentedOnAsset.meta?.bio
                      : compliment.meta?.prompts?.bio}
                  </StyledText>
                </View>
              );
            }
            break;
          case 'POV_MEMES': {
            let url = '';
            // let isVideo = false;
            const povInfo =
              compliment.meta?.povMemes?.schmoozePredicts?.prompt ?? '';
            switch (compliment.meta?.povMemes?.cardType) {
              case 'common_insights':
                url =
                  compliment.version === 0
                    ? compliment.complimentedOnAsset.url ?? ''
                    : compliment.meta?.povMemes?.commonInsights?.thumbnailUrl ??
                      '';
                // isVideo =
                //   compliment.version === 0
                //     ? compliment.complimentedOnAsset.contentType === 'video'
                //     : compliment.meta?.povMemes?.commonInsights?.contentType ===
                //       'video';
                // renderedFooter = (
                //   <CommonInsightsFooter
                //     matchProfilePhoto={matchProfilePhoto ?? ''}
                //     variant="blue"
                //     prompt={
                //       compliment.meta?.povMemes?.commonInsights?.prompt ?? ''
                //     }
                //   />
                // );
                break;
              case 'schmooze_predicts':
                url =
                  compliment.version === 0
                    ? compliment.complimentedOnAsset.url ?? ''
                    : compliment.meta?.povMemes?.schmoozePredicts
                        ?.thumbnailUrl ?? '';
                // isVideo =
                //   compliment.version === 0
                //     ? compliment.meta?.povMemes?.schmoozePredicts
                //         ?.contentType === 'video'
                //     : false;

                // renderedFooter = (
                //   <GenericFooter
                //     prompt={
                //       compliment.meta?.povMemes?.schmoozePredicts?.prompt ?? ''
                //     }
                //   />
                // );
                break;
              default:
                break;
            }
            renderedMedia = (
              <Show
                when={compliment.meta?.povMemes?.cardType !== 'compatible_tags'}
              >
                <View
                  style={{
                    borderRadius: borderRadii.sm,
                    overflow: 'hidden',
                    backgroundColor:
                      message.senderId === selfId
                        ? colors.monoVariants.chillGrey_1
                        : colors.greenShades.matchRecCard,
                  }}
                >
                  <Image
                    blurRadius={50}
                    resizeMode="cover"
                    source={{ uri: url }}
                    style={[
                      styles.complimentAsset,
                      {
                        aspectRatio: aspectRatios[compliment.section],
                        position: 'absolute',
                      },
                    ]}
                  />
                  <FastImage
                    resizeMode="contain"
                    source={{
                      uri: url,
                    }}
                    style={{
                      aspectRatio: aspectRatios[compliment.section],
                      width: '100%',
                    }}
                  />
                  <Show when={povInfo.length > 0}>
                    <View
                      style={{
                        flex: 1,
                        padding: 8,
                        justifyContent: 'center',
                      }}
                    >
                      <StyledText
                        style={{ color: colors.typography.onyx }}
                        variant="b2-m"
                      >
                        {povInfo}
                      </StyledText>
                    </View>
                  </Show>
                </View>
                {/* <>
                  <CommonCompliment
                    assetAspectRatio={aspectRatios[compliment.section]}
                    isVideo={isVideo ?? false}
                    url={url ?? ''}
                  />
                  {compliment.version !== 0 ? renderedFooter : null}
                </> */}
              </Show>
            );
            break;
          }
          case 'USER_MEME_INSIGHTS':
            renderedMedia = (
              <PersonalityInsightMsgCard
                gradient={compliment.meta?.userMemeInsights?.gradient}
                graphic={compliment.meta?.userMemeInsights?.graphic}
                id={compliment.meta?.userMemeInsights?.id}
                insightText={compliment.meta?.userMemeInsights?.insightText}
                pattern={compliment.meta?.userMemeInsights?.pattern}
                source={compliment.meta?.userMemeInsights?.source}
                highlightWords={
                  compliment.meta?.userMemeInsights?.highlightWords
                }
                isMothersDayInsight={
                  compliment.meta?.userMemeInsights?.isMothersDayInsight
                }
              />
            );
            break;
          default:
            break;
        }
        renderedMessage = (
          <View>
            <View
              style={{
                borderTopLeftRadius: borderRadii.sm,
                borderTopRightRadius: borderRadii.sm,
                width: '100%',
                height: 48,
                position: 'absolute',
                backgroundColor: colors.common.black,
              }}
            >
              <View
                style={{
                  paddingTop: 4,
                  gap: 4,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <FastImage
                  source={require('@images/match-recommendation-screen/thunder.webp')}
                  style={{ aspectRatio: 1, height: dimensions[3.5] }}
                />
                <StyledText
                  style={{ color: colors.greenShades.gShadesGreen_9 }}
                  variant="b2-m"
                >
                  Complimented you!
                </StyledText>
              </View>
            </View>
            <View
              style={{
                gap: 8,
                marginTop: 26,
              }}
            >
              {renderedMedia}
              <StyledText style={styles.text} variant="b2-m">
                {compliment.message}
              </StyledText>
            </View>
          </View>
        );
      }
    }
  }
  const pokeNote = message.meta?.matchUserActions?.pokeNote;
  if (pokeNote) {
    return (
      <View>
        <View
          style={{
            paddingHorizontal: dimensions[2],
            paddingVertical: dimensions[1.5],
            backgroundColor: colors.typography.vampireBlack,
            borderRadius: borderRadii.xs,
            flexDirection: 'row',
            alignItems: 'center',
            alignSelf: 'flex-start',
          }}
        >
          <FastImage
            source={require('@images/poke/poke.webp')}
            style={{
              height: dimensions[4],
              width: dimensions[4],
              marginRight: dimensions[1],
            }}
          />
          <StyledText
            style={{ color: colors.greenShades.gShadesGreen_8 }}
            variant="b2-m"
          >
            Poked you!
          </StyledText>
        </View>
        <StyledText style={{ marginTop: dimensions[1] }} variant="b2-m">
          {pokeNote}
        </StyledText>
      </View>
    );
  }
  return (
    <View style={styles.contentWrapper}>
      <Show when={isReplyVisible}>
        <BubbleReplyTag
          isSentBySelf={isSentBySelf}
          parentMessageType={message.type}
          senderName={repliedToMessageSenderName}
          message={
            message.type === 'povReply'
              ? message
              : (message as ReplyMediaMessage | ReplyTextMessage).reply
          }
          onPressPOVReply={onPressReplyPOV}
          onPressReply={onPressReply}
        />
      </Show>
      {renderedMessage}
      {typeof message.content !== 'string' &&
      message.content.length > 0 &&
      message.content[0].caption &&
      !message.content[0].isViewOnce ? (
        <StyledText style={{ padding: 4 }} variant="b2-m">
          {message.content[0].caption}
        </StyledText>
      ) : null}
    </View>
  );
};

export default BubbleContent;
