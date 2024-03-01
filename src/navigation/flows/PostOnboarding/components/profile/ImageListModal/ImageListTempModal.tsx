import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Modal,
  Pressable,
  View,
  Image,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import AnimatedLottieView from 'lottie-react-native';
import { FlatList } from 'react-native-gesture-handler';
import { ResizeMode, Video } from 'expo-av';
import convertToProxy from 'react-native-video-cache';
import {
  MuteIcon,
  Show,
  StyledText,
  UnMuteIcon,
  VideoContent,
} from '@components';

import { colors, dimensions } from '@foundation';

import { useVideoPlayQuery } from '@hooks';
import { QueryKeyGenerator } from '@utils';
import type { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';
import { useQueryClient } from '@providers';

import type { Props } from './types';
import styles from './styles';
import { Pagination } from './components';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const bg_white = 'rgba(255, 255, 255, 0.8)';

const ImageListTempModal = ({
  imageList,
  isVisible,
  visibleTileIndex = 0,
  onClose,
  type,
  changeIndex,
  title,
}: Props) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const screenWidth = Dimensions.get('screen').width;
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    setCurrentIndex(visibleTileIndex);
    listRef.current?.scrollToIndex({
      index: visibleTileIndex,
      animated: false,
    });
  }, [visibleTileIndex, changeIndex]);

  return (
    <Modal
      transparent
      animationType="fade"
      visible={isVisible}
      onRequestClose={onClose}
    >
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose}>
          <View style={styles.background} />
        </Pressable>
        <StyledText style={{ textAlign: 'center', color: colors.white }}>
          {title}
        </StyledText>
        <View style={styles.carouselWrapper}>
          <View style={{ flex: 1 }}>
            <FlatList
              ref={listRef}
              disableIntervalMomentum
              horizontal
              pagingEnabled
              data={imageList}
              scrollEventThrottle={16}
              showsHorizontalScrollIndicator={false}
              renderItem={({ item, index }) => (
                <RenderItem
                  contentUrl={item}
                  playVideo={index === currentIndex}
                  type={type as string}
                />
              )}
              onScroll={(e) => {
                const index = Math.ceil(
                  e.nativeEvent.contentOffset.x / screenWidth
                );
                setCurrentIndex(index);
              }}
              onScrollToIndexFailed={(info) => {
                const wait = new Promise((resolve) => setTimeout(resolve, 500));
                wait.then(() => {
                  listRef.current?.scrollToIndex({
                    index: info.index,
                    animated: true,
                  });
                });
              }}
            />
            <View
              style={{
                flexDirection: 'row',
                marginTop: 24,
                alignSelf: 'center',
                gap: 8,
              }}
            >
              {Array.from({ length: imageList.length }, (_, k) => k).map(
                (num, i) => (
                  <Pagination
                    key={num}
                    backgroundColor={bg_white}
                    currentIndex={currentIndex}
                    index={i}
                  />
                )
              )}
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ImageListTempModal;

const RenderItem = ({
  contentUrl,
  type,
  playVideo: shouldPlay,
}: {
  contentUrl: string;
  type: string;
  playVideo: boolean;
}) => {
  const [loading, setLoading] = useState(false);

  const playValueHolder = useMemo(() => new Animated.Value(0), []);

  const videoRef = useRef<Video>(null);
  const queryClient = useQueryClient();
  const contentType = contentUrl.slice(-4) === '.mp4' ? 'video' : 'image';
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
        <Image
          blurRadius={75}
          resizeMode="cover"
          source={{ uri: contentUrl.replace('mp4', 'webp') }}
          style={styles.tileCover}
        />
      </Show>
      <Show
        when={contentType === 'video'}
        fallback={
          <FastImage
            resizeMode="contain"
            source={{ uri: contentUrl }}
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
            source={{ uri: convertToProxy(contentUrl) }}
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
              color={colors.white}
              fillColor={colors.white}
              size={dimensions[5]}
            />
          ) : (
            <MuteIcon
              color={colors.white}
              fillColor={colors.white}
              size={dimensions[5]}
            />
          )}
        </Pressable>
      ) : null}
    </Pressable>
  );
};
