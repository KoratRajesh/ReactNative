import { useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import AnimatedLottieView from 'lottie-react-native';
import { ResizeMode, Video } from 'expo-av';
import convertToProxy from 'react-native-video-cache';
import { MuteIcon, Show, UnMuteIcon, VideoContent } from '@components';

import { colors, dimensions } from '@foundation';

import { useVideoPlayQuery } from '@hooks';
import { QueryKeyGenerator } from '@utils';
import type { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';
import { useQueryClient } from '@providers';

import styles from './styles';
import { Blurhash } from 'react-native-blurhash';
import { StyleSheet } from 'react-native';
import { Props } from './types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const RenderItem = ({ item, type, isPlayingVideo: shouldPlay }: Props) => {
  const [loading, setLoading] = useState(false);

  const playValueHolder = useMemo(() => new Animated.Value(0), []);

  const videoRef = useRef<Video>(null);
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
          videoRef.current?.pauseAsync();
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
        videoRef.current?.playAsync();
      }
    });
  };

  //TODO handle blur

  return (
    <Pressable style={styles.tileWrapper} onPress={() => console.log('popop')}>
      <Show when={loading}>
        <View style={styles.loaderWrapper}>
          <AnimatedLottieView
            autoPlay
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
            isLooping
            isMuted={isMuted}
            resizeMode={ResizeMode.CONTAIN}
            shouldPlay={shouldPlay}
            source={{ uri: convertToProxy(item.uri) }}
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
              color={colors._newColors.common.white}
              fillColor={colors._newColors.common.white}
              size={dimensions[5]}
            />
          ) : (
            <MuteIcon
              color={colors._newColors.common.white}
              fillColor={colors._newColors.common.white}
              size={dimensions[5]}
            />
          )}
        </Pressable>
      ) : null}
    </Pressable>
  );
};

export default RenderItem;
