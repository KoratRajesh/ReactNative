import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { AVPlaybackStatus, ResizeMode, Video } from 'expo-av';
import { useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CrossIcon,
  MuteIcon,
  PauseIcon,
  PlayIcon,
  Show,
  TopNavIconButton,
  UnMuteIcon,
} from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import { useRef, useState } from 'react';
import { convertBase100ToHex } from '@utils';

import { useAuth } from '@hooks';

const MessageMediaScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const authToken = useAuth((auth) => auth.token);
  const headerStyle = { top: Math.max(dimensions[14], top) };
  const [isMuted, setIsMuted] = useState(false);
  const { media } = route.params;
  const isVideo = media.type === 'video';
  const dismissScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const videoRef = useRef<Video>(null);

  const progressPercent = useSharedValue(0);
  const updatePlaybackProgress = (status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      const progressValue =
        (status.positionMillis / (status.durationMillis ?? 1)) * 100;
      progressPercent.value = progressValue;
    }
  };

  const pauseVideo = async () => {
    if (videoRef.current) {
      videoRef.current?.pauseAsync();
      setIsPlaying(false);
    }
  };
  const playVideo = () => {
    videoRef.current?.playAsync();
    setIsPlaying(true);
  };

  const onPressIcon = () => {
    if (!isPlaying) {
      playVideo();
    } else {
      pauseVideo();
    }
  };

  const [isPlaying, setIsPlaying] = useState(true);

  const touchY = useRef(0);

  return (
    <View
      style={styles.wrapper}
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
                uri: media.url,
                headers: {
                  Authorization: authToken ?? '',
                },
              }}
            />
          }
        >
          <Video
            ref={videoRef}
            isLooping
            shouldPlay
            isMuted={isMuted}
            progressUpdateIntervalMillis={16}
            resizeMode={ResizeMode.CONTAIN}
            source={{ uri: media.url }}
            style={styles.image}
            onPlaybackStatusUpdate={updatePlaybackProgress}
          />
        </Show>
      </View>

      <View style={[styles.headerWrapper, headerStyle]}>
        <TopNavIconButton
          icon={
            <CrossIcon
              color={colors.typography.vampireBlack}
              size={dimensions[4]}
            />
          }
          onPress={dismissScreen}
        />
      </View>
      {isVideo ? (
        <View
          style={{
            position: 'absolute',
            justifyContent: 'center',
            alignItems: 'center',
            bottom: 0,
            paddingHorizontal: 12,
            height: 80,
            flexDirection: 'row',
            backgroundColor:
              colors.typography.vampireBlack + convertBase100ToHex(40),
            width: '100%',
          }}
        >
          <Pressable
            style={{
              padding: 8,
            }}
            onPress={onPressIcon}
          >
            {isPlaying ? (
              <PauseIcon color={colors.common.white} />
            ) : (
              <PlayIcon color={colors.common.white} />
            )}
          </Pressable>
          <View
            style={{
              flex: 1,
            }}
          />
          <Pressable onPress={() => setIsMuted(!isMuted)}>
            {!isMuted ? (
              <UnMuteIcon
                color={colors.common.white}
                fillColor={colors.common.white}
                size={dimensions[4.5]}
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
