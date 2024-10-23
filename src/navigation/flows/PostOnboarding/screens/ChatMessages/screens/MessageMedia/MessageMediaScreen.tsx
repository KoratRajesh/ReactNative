import { AVPlaybackStatus, ResizeMode, Video } from 'expo-av';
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
import { Dimensions, Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { useRef, useState } from 'react';

import FastImage from 'react-native-fast-image';
import type { Props } from './types';
import { convertBase100ToHex } from '@utils';
import styles from './styles';
import { useAuth } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSharedValue } from 'react-native-reanimated';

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
      <View
        style={{
          width: '100%',
          alignContent: 'center',
          alignItems: 'center',
          justifyContent: 'flex-start',
          backgroundColor: colors.common.black + convertBase100ToHex(60),
          height: Dimensions.get('screen').height * 0.25,
          paddingTop: 40,
          position: 'absolute',
          bottom: 0,
          paddingHorizontal: 20,
          left: 0,
          right: 0,
        }}
      >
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
      <View style={[styles.headerWrapper, headerStyle]}>
        <TopNavIconButton
          icon={
            <CrossIcon
              color={colors.primary.yaleBlue}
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
          <Pressable onPress={() => setIsMuted(!isMuted)}>
            {isMuted ? (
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
