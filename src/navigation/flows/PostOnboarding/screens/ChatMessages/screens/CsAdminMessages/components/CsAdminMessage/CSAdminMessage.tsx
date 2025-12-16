import { Show, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import { CsNotifMedia, CsNotifMediaMessage, Media } from '@types';
import { VideoView, useVideoPlayer } from 'expo-video';
import { useCallback, useMemo } from 'react';
import { Dimensions, Pressable, View, ViewStyle } from 'react-native';
import CommunityBubble from '../../../CommunityChat/components/CommunityBubble/CommunityBubble';
import { CsAdminNavProp } from '../../types';
import styles from './styles';
import { Props } from './types';

const MAX_WIDTH = Dimensions.get('window').width - 40;

const CSAdminMessage = ({ message, onClickAppAction }: Props) => {
  const navigation = useNavigation<CsAdminNavProp>();

  const onPressLink = useCallback(
    (linkUrl: string, successUrl?: string) => {
      switch (linkUrl) {
        case 'inviteFriends://':
          onClickAppAction('openReferral');
          break;
        case 'completeProfile://':
          onClickAppAction('completeProfile');
          break;
        case 'verifyProfile://':
          onClickAppAction('verifyProfile');
          break;
        default:
          navigation.navigate('WebView', {
            url: linkUrl,
            successUrl: successUrl,
          });
      }
    },
    [navigation, onClickAppAction]
  );

  const onPressMedia = useCallback(
    (url: string, contentType: CsNotifMedia['type']) => {
      if (contentType === 'gif') return;
      const media: Media<'image'> | Media<'video'> = {
        isDeleted: false,
        mediaId: '',
        url: url ?? '',
        type: contentType ?? 'image',
        thumbnailUrl: url ?? '',
      };
      navigation.navigate('ChatMessages', {
        screen: 'MessageMedia',
        params: { media: media },
      });
    },
    [navigation]
  );
  const renderedMessage = useMemo(() => {
    switch (message.type) {
      case 'text':
        return <StyledText variant="b2-m">{message.content}</StyledText>;
      case 'media':
        return (
          <MediaMessage
            messageContent={message.content}
            onPressMedia={onPressMedia}
          />
        );
      case 'clickableLink':
        return (
          <View style={{ gap: 8 }}>
            {message.media ? (
              <MediaMessage
                messageContent={message.media}
                onPressMedia={onPressMedia}
              />
            ) : null}
            {message.content ? (
              <StyledText variant="b2-m">{message.content}</StyledText>
            ) : null}
            <Pressable
              style={styles.button}
              onPress={() => onPressLink(message.linkUrl, message?.successUrl)}
            >
              <Show when={!!message.content}>
                <View style={styles.divider} />
              </Show>
              <StyledText style={styles.link} variant="h4">
                {message.linkText}
              </StyledText>
            </Pressable>
          </View>
        );

      default:
        break;
    }
  }, [message, onPressMedia, onPressLink]);
  return (
    <CommunityBubble
      isVerified
      isSentBySelf={false}
      maxWidth={MAX_WIDTH}
      showDetails={false}
      type={message.type}
      userPhoto={''}
      username={''}
    >
      {renderedMessage}
    </CommunityBubble>
  );
};

export default CSAdminMessage;

const MediaMessage = ({
  onPressMedia,
  messageContent,
  aspectRatio = 0.75,
}: {
  onPressMedia: (url: string, contentType: CsNotifMedia['type']) => void;
  messageContent: CsNotifMediaMessage['content'];
  aspectRatio?: ViewStyle['aspectRatio'];
}) => {
  const getGifUri = (id: string) => {
    const gifURL = `https://media.giphy.com/media/${id}/giphy.gif`;

    return gifURL;
  };
  const extraStyle = { aspectRatio: aspectRatio };
  return (
    <Pressable
      style={{ gap: 8 }}
      onPress={() => onPressMedia(messageContent.url, messageContent.type)}
    >
      <Show
        when={messageContent.type === 'video'}
        fallback={
          <FastImage
            resizeMode="cover"
            source={{
              uri:
                messageContent.type === 'gif'
                  ? getGifUri(messageContent.url)
                  : messageContent.url,
            }}
            style={[
              styles.messageMedia,
              { aspectRatio: messageContent.type === 'gif' ? 1.5 : 0.75 },
              extraStyle,
            ]}
          />
        }
      >
        <View style={{}}>
          <VideoView
            contentFit="cover"
            nativeControls={false}
            style={[styles.messageMedia, extraStyle]}
            player={useVideoPlayer({ uri: messageContent.url }, (player) => {
              player.muted = true;
              player.pause();
            })}
          />
          <View style={styles.playIconWrapper}>
            <FastImage
              resizeMode="contain"
              source={require('@images/invite-flow/play-large.webp')}
              style={styles.playIcon}
            />
          </View>
        </View>
      </Show>
      <StyledText variant="b2-m">{messageContent.caption}</StyledText>
    </Pressable>
  );
};
