import {
  Animated,
  Dimensions,
  Easing,
  Modal,
  Pressable,
  View,
} from 'react-native';
import FastImage from 'react-native-fast-image';

import {
  BlurView,
  MuteIcon,
  PageCarousel,
  Show,
  StyledText,
  TopNavIconButton,
  UnMuteIcon,
  VideoContent,
} from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import { ResizeMode, Video } from 'expo-av';
import { useMemo, useRef, useState } from 'react';
import { Image } from 'react-native';

const SCREEN_WIDTH = Dimensions.get('screen').width;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const carouselWidth = SCREEN_WIDTH;
const ImageListModal = ({
  imageList,
  isVisible,
  visibleTileIndex = 0,
  onClose,
  type,
  title,
}: Props) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  return (
    <Modal
      transparent
      animationType="fade"
      visible={isVisible}
      onRequestClose={onClose}
    >
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose}>
          <BlurView style={styles.background} />
        </Pressable>
        <StyledText style={{ textAlign: 'center', color: colors.white }}>
          {title}
        </StyledText>
        <View style={styles.carouselWrapper}>
          <PageCarousel
            bulletColor={colors.white}
            initialScrollIndex={visibleTileIndex}
            width={carouselWidth}
            onActiveBulletIndexChange={(index) => setCurrentIndex(index)}
          >
            {imageList.map((contentUrl, index) => {
              return (
                <RenderItem
                  key={contentUrl}
                  contentUrl={contentUrl}
                  playVideo={currentIndex == index}
                  type={type}
                />
              );
            })}
          </PageCarousel>
        </View>
      </View>
    </Modal>
  );
};

export default ImageListModal;

const RenderItem = ({ contentUrl, type, playVideo: shouldPlay }) => {
  const playValueHolder = useMemo(() => new Animated.Value(0), []);

  const videoRef = useRef<Video>(null);
  const contentType = contentUrl.slice(-4) === '.mp4' ? 'video' : 'image';

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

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
      <Show
        when={contentType === 'video'}
        fallback={
          <>
            <Show when={type !== 'image/gif'}>
              <Image
                blurRadius={75}
                resizeMode="cover"
                source={{ uri: contentUrl }}
                style={styles.tileCover}
              />
            </Show>
            <FastImage
              resizeMode="contain"
              source={{ uri: contentUrl }}
              style={styles.tileImage}
            />
          </>
        }
      >
        <Pressable style={{ flex: 1 }} onPress={handleOnPress}>
          <VideoContent
            ref={videoRef}
            isLooping
            isMuted={isMuted}
            resizeMode={ResizeMode.COVER}
            shouldPlay={shouldPlay}
            source={{ uri: contentUrl }}
          />
          <AnimatedPressable
            style={[styles.pressablePlay, { opacity: playValueHolder }]}
            onPress={handleOnPress}
          >
            <FastImage
              source={require('@images/UGCFlow/MemePreview.webp')}
              style={{
                flex: 1,
              }}
            />
          </AnimatedPressable>
        </Pressable>
      </Show>
      {contentType === 'video' && isPlaying ? (
        <View style={styles.muteIcon}>
          <TopNavIconButton
            size="lg"
            icon={
              isMuted ? (
                <UnMuteIcon color={colors.steelBlue} size={dimensions[4]} />
              ) : (
                <MuteIcon color={colors.steelBlue} size={dimensions[4]} />
              )
            }
            onPress={() => setIsMuted((state) => !state)}
          />
        </View>
      ) : null}
    </Pressable>
  );
};
