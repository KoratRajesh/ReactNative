import {
  CrossIcon,
  MuteIcon,
  PauseIcon,
  PlayIcon,
  Show,
  StyledText,
  TopNavIconButton,
  UnMuteIcon,
} from '@components';
import { colors, dimensions } from '@foundation';
import { VideoView, useVideoPlayer } from 'expo-video';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import { useAuth } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import type { Props } from './types';

const MessageMediaScreen = ({ navigation, route }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const authToken = useAuth((auth) => auth.token);
  const headerStyle = { top: Math.max(dimensions[14], top) };
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[8], bottom),
    paddingTop: Math.max(top, dimensions[14]),
  };
  const [isMuted, setIsMuted] = useState(false);
  const { media } = route.params;
  const isVideo = media.type === 'video';
  const isBase64 = media.type === 'image/b64';
  const dismissScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  console.log('media', media);

  const player = useVideoPlayer(
    isVideo ? { uri: media.url } : null,
    (player) => {
      if (player) {
        player.loop = true;
        player.muted = isMuted;
        player.play();
      }
    }
  );

  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (player) {
      player.muted = isMuted;
    }
  }, [isMuted, player]);

  const pauseVideo = () => {
    if (player) {
      player.pause();
      setIsPlaying(false);
    }
  };

  const playVideo = () => {
    if (player) {
      player.play();
      setIsPlaying(true);
    }
  };

  const onPressIcon = () => {
    if (!isPlaying) {
      playVideo();
    } else {
      pauseVideo();
    }
  };

  const touchY = useRef(0);

  return (
    <View
      style={[styles.wrapper, wrapperStyle]}
      onTouchStart={(e) => (touchY.current = e.nativeEvent.pageY)}
      onTouchEnd={(e) => {
        if (touchY.current - e.nativeEvent.pageY < -20) {
          navigation.pop();
        }
      }}
    >
      <View style={styles.mediaWrapper}>
        <Show
          when={isVideo}
          fallback={
            <FastImage
              resizeMode="contain"
              style={styles.image}
              source={{
                uri: isBase64
                  ? `data:image/png;base64,${media.base64}`
                  : media.url,
                headers:
                  Platform.OS == 'android'
                    ? {
                        Authorization: authToken ?? '',
                      }
                    : {},
              }}
            />
          }
        >
          <View />
          <VideoView
            contentFit="contain"
            nativeControls={false}
            player={player}
            style={styles.image}
          />
        </Show>
      </View>
      {media.caption ? (
        <View style={styles.captionWrapper}>
          {media.caption ? (
            <StyledText
              style={{
                color: colors.common.white,
              }}
            >
              {media.caption}
            </StyledText>
          ) : null}
        </View>
      ) : null}
      <View style={[styles.headerWrapper, headerStyle]}>
        <TopNavIconButton
          icon={
            <CrossIcon
              color={colors.common.white}
              size={dimensions[5]}
              strokeWidth={2}
            />
          }
          onPress={dismissScreen}
        />
      </View>
      {isVideo ? (
        <View style={styles.videoControlWrapper}>
          <Pressable style={{ padding: 8 }} onPress={onPressIcon}>
            {isPlaying ? (
              <PauseIcon color={colors.common.white} />
            ) : (
              <PlayIcon color={colors.common.white} />
            )}
          </Pressable>
          <Pressable
            style={{ padding: 8 }}
            onPress={() => setIsMuted(!isMuted)}
          >
            {isMuted ? (
              <UnMuteIcon
                color={colors.common.white}
                fillColor={colors.common.white}
                size={dimensions[5]}
              />
            ) : (
              <MuteIcon
                color={colors.common.white}
                fillColor={colors.common.white}
                size={dimensions[4.5]}
              />
            )}
          </Pressable>
        </View>
      ) : null}
    </View>
  );
};

export default MessageMediaScreen;
