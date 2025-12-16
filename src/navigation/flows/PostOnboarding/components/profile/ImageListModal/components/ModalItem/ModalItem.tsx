import { MuteIcon, Show, UnMuteIcon, VideoContent } from '@components';
import FastImage from '@d11/react-native-fast-image';
import AnimatedLottieView from 'lottie-react-native';
import { useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';

import { colors, dimensions } from '@foundation';

import { useVideoPlayQuery } from '@hooks';
import type { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

import { VideoPlayer } from 'expo-video';
import { StyleSheet } from 'react-native';
import { Blurhash } from 'react-native-blurhash';
import styles from './styles';
import { Props } from './types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const RenderItem = ({ item, type, isPlayingVideo: shouldPlay }: Props) => {
  const [loading, setLoading] = useState(false);

  const playValueHolder = useMemo(() => new Animated.Value(0), []);

  const videoRef = useRef<VideoPlayer>(null);
  const queryClient = useQueryClient();
  const contentType = item.uri.slice(-4) === '.mp4' ? 'video' : 'image';
  const { data: isMuted } = useVideoPlayQuery({
    select: (data) => data.isMuted,
  });
  const [isPlaying, setIsPlaying] = useState(true);

  const toggleMute = () => {
    queryClient.setQueryData(
      QueryKeyGenerator.MemeVideoPlay(),
      (prev: VideoPlayQueryData) => {
        return { ...prev, isMuted: !prev.isMuted };
      }
    );
  };

  const handleOnPress = () => {
    if (isPlaying) {
      pauseVideo();
    } else {
      playVideo();
    }
    setIsPlaying(!isPlaying);
  };

  const pauseVideo = async () => {
    if (videoRef.current) {
      Animated.timing(playValueHolder, {
        toValue: 1,
        duration: 100,
        easing: Easing.ease,
        useNativeDriver: false,
      }).start((res) => {
        if (res.finished) {
          videoRef.current?.pause();
        }
      });
    }
  };
  const playVideo = () => {
    Animated.timing(playValueHolder, {
      toValue: 0,
      duration: 100,
      easing: Easing.ease,
      useNativeDriver: false,
    }).start((res) => {
      if (res.finished) {
        videoRef.current?.resume();
      }
    });
  };

  //TODO handle blur

  return (
    <Pressable style={styles.tileWrapper}>
      <Show when={loading}>
        <View style={styles.loaderWrapper}>
          <AnimatedLottieView
            autoPlay
            cacheComposition
            loop
            source={require('@lottie/common/loader.json')}
            style={styles.lottie}
          />
        </View>
      </Show>
      <Show when={type !== 'image/gif'}>
        <Blurhash
          blurhash={item.contentBlurhash as string}
          style={StyleSheet.absoluteFillObject}
        />
      </Show>
      <Show
        when={contentType === 'video'}
        fallback={
          <FastImage
            resizeMode="contain"
            source={{ uri: item.uri }}
            style={styles.tileImage}
          />
        }
      >
        <Pressable style={{ flex: 1 }} onPress={handleOnPress}>
          <VideoContent
            ref={videoRef}
            repeat
            contentFit={'contain'}
            muted={isMuted}
            paused={!shouldPlay}
            source={{ uri: item.uri }}
            onLoad={() => setLoading(false)}
            onLoadStart={() => setLoading(true)}
          />

          <AnimatedPressable
            style={[styles.pressablePlay, { opacity: playValueHolder }]}
            onPress={handleOnPress}
          >
            <FastImage
              source={require('@images/UGCFlow/MemePreview.webp')}
              style={{ flex: 1 }}
            />
          </AnimatedPressable>
        </Pressable>
      </Show>
      {contentType === 'video' && isPlaying ? (
        <Pressable style={styles.muteIcon} onPress={toggleMute}>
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
              size={dimensions[5]}
            />
          )}
        </Pressable>
      ) : null}
    </Pressable>
  );
};

export default RenderItem;
