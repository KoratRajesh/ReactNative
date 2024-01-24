import { useCallback, useRef, useState } from 'react';
import { Animated, Image, Pressable, StyleSheet, View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import { ResizeMode, Video } from 'expo-av';
import FastImage from 'react-native-fast-image';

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

const SingleMeme = ({ item, itemWidth, itemGap, shouldPlayVideo }: Props) => {
  const isVideo = item.type === 'video';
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
  return (
    <>
      <Pressable
        style={[styles.item, { marginRight: itemGap, width: itemWidth }]}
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
        <Image
          blurRadius={50}
          resizeMode="cover"
          source={{ uri: item.url }}
          style={[StyleSheet.absoluteFillObject, styles.image]}
        />
        <Show
          when={isVideo}
          fallback={
            <FastImage
              resizeMode="contain"
              source={{ uri: item.url }}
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
            source={{ uri: item.url }}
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
          when={item.hasAudio}
          fallback={
            <NoAudioIcon
              color={colors.white}
              fillColor={colors.white}
              size={dimensions[6]}
            />
          }
        >
          <Show
            when={!isMuted}
            fallback={
              <UnMuteIcon
                color={colors.white}
                fillColor={colors.white}
                size={dimensions[6]}
              />
            }
          >
            <MuteIcon
              color={colors.white}
              fillColor={colors.white}
              size={dimensions[6]}
            />
          </Show>
        </Show>
      </Animated.View>
      <Show when={isVideo}>
        <Pressable style={styles.replayButton} onPress={onReplayPress}>
          <ReplayIcon color={colors.white} size={dimensions[5]} />
        </Pressable>
      </Show>
    </>
  );
};

export default SingleMeme;
