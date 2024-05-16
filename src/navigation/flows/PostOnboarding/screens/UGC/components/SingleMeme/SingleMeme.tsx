import { useCallback, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import { ResizeMode, Video } from 'expo-av';
import FastImage from 'react-native-fast-image';
import convertToProxy from 'react-native-video-cache';
import {
  MuteIcon,
  NoAudioIcon,
  ReplayIcon,
  Show,
  UnMuteIcon,
  VideoContent,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useVideoPlayQuery } from '@hooks';
import { queryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';

import { Props } from './types';
import styles from './styles';
import { Blurhash } from 'react-native-blurhash';
const SingleMeme = ({
  mediaType,
  contentBlurhash,
  url,
  hasAudio,
  itemWidth,
  itemGap,
  shouldPlayVideo,
}: Props) => {
  const isVideo = mediaType === 'video';
  const [memeDimensions, setMemeDimensions] = useState<{
    width: number;
    height: number;
  }>({ width: 0, height: 0 });

  const { data: isMuted } = useVideoPlayQuery({
    select: (data) => data.isMuted,
  });
  const [isMediaLoading, setIsMediaLoading] = useState(false);
  const [shouldPlay, setShouldPlay] = useState(true);
  const opacityAnimation = useRef(new Animated.Value(0)).current;
  const videoRef = useRef<Video>(null);

  const onReplayPress = () => {
    if (videoRef.current) {
      videoRef.current.replayAsync();
    }
  };

  const onPressMeme = useCallback(() => {
    if (isVideo && shouldPlay) {
      queryClient.setQueryData(
        QueryKeyGenerator.MemeVideoPlay(),
        (prev: VideoPlayQueryData) => {
          return { ...prev, isMuted: !isMuted };
        }
      );
      setTimeout(() => {
        Animated.timing(opacityAnimation, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }).start(() => {
          setTimeout(() => {
            Animated.timing(opacityAnimation, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            }).start();
          }, 1000);
        });
      }, 0);
    }
  }, [isMuted, isVideo, opacityAnimation, shouldPlay]);
  const playVideo = isVideo && shouldPlay && shouldPlayVideo;
  const marginStyles = itemGap ? { marginRight: itemGap * 1.25 } : null;
  return (
    <>
      <Pressable
        style={[styles.item, { width: itemWidth }, marginStyles]}
        onLongPress={() => setShouldPlay(false)}
        onPress={onPressMeme}
        onPressOut={() => setShouldPlay(true)}
        onLayout={(e) =>
          setMemeDimensions({
            height: e.nativeEvent.layout.height,
            width: e.nativeEvent.layout.width,
          })
        }
      >
        <Blurhash
          blurhash={contentBlurhash}
          style={StyleSheet.absoluteFillObject}
        />
        <Show
          when={isVideo}
          fallback={
            <FastImage
              resizeMode="contain"
              source={{ uri: url }}
              style={styles.image}
            />
          }
        >
          <VideoContent
            ref={videoRef}
            isLooping
            isMuted={isMuted}
            resizeMode={ResizeMode.CONTAIN}
            shouldPlay={playVideo}
            source={{ uri: convertToProxy(url) }}
            style={styles.image}
            onLoad={() => setIsMediaLoading(false)}
            onLoadStart={() => setIsMediaLoading(true)}
          />
        </Show>
      </Pressable>
      <Show when={isMediaLoading}>
        <View style={styles.loaderWrapper}>
          <AnimatedLottieView
            autoPlay
            loop
            source={require('@lottie/common/loader.json')}
            style={styles.lottie}
          />
        </View>
      </Show>

      <Animated.View
        style={[
          styles.pressablePlay,
          {
            opacity: opacityAnimation,
            left: memeDimensions.width / 2 - dimensions[11] / 2,
            top: memeDimensions.height / 2 - dimensions[11] / 2,
          },
        ]}
      >
        <Show
          when={!!hasAudio}
          fallback={
            <NoAudioIcon
              color={colors._newColors.common.white}
              fillColor={colors._newColors.common.white}
              size={dimensions[6]}
            />
          }
        >
          <Show
            when={!isMuted}
            fallback={
              <UnMuteIcon
                color={colors._newColors.common.white}
                fillColor={colors._newColors.common.white}
                size={dimensions[6]}
              />
            }
          >
            <MuteIcon
              color={colors._newColors.common.white}
              fillColor={colors._newColors.common.white}
              size={dimensions[6]}
            />
          </Show>
        </Show>
      </Animated.View>
      <Show when={isVideo}>
        <Pressable style={styles.replayButton} onPress={onReplayPress}>
          <ReplayIcon
            color={colors._newColors.common.white}
            size={dimensions[5]}
          />
        </Pressable>
      </Show>
    </>
  );
};

export default SingleMeme;
