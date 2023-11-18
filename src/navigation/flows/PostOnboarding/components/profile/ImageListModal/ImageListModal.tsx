import {
  Animated,
  Dimensions,
  Easing,
  LayoutAnimation,
  Modal,
  PanResponder,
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
const deviceHeight = Dimensions.get('screen').height;

const ImageListModal = ({
  imageList,
  isVisible,
  visibleTileIndex = 0,
  onClose,
  type,
  title,
}: Props) => {
  const playValueHolder = useMemo(() => new Animated.Value(0), []);

  const videoRef = useRef<Video>(null);
  const [isMuted, setIsMuted] = useState(false);

  const carouselWidth = SCREEN_WIDTH;

  const [isPlaying, setIsPlaying] = useState(true);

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
  const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

  const renderedTiles = imageList.map((contentUrl) => {
    const contentType = contentUrl.slice(-4) === '.mp4' ? 'video' : 'image';

    return (
      <View key={contentUrl} style={styles.tileWrapper}>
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
              shouldPlay
              isMuted={isMuted}
              resizeMode={ResizeMode.COVER}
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
          <View
            style={{
              position: 'absolute',
              right: 6,
              bottom: 12,
            }}
          >
            <TopNavIconButton
              size="lg"
              icon={
                isMuted ? (
                  <UnMuteIcon color={colors.steelBlue} size={dimensions[4]} />
                ) : (
                  <MuteIcon color={colors.steelBlue} size={dimensions[4]} />
                )
              }
              onPress={() => setIsMuted(!isMuted)}
            />
          </View>
        ) : null}
      </View>
    );
  });
  const reset = (closeModal?: boolean, down?: boolean) => {
    Animated.spring(animtion, {
      toValue: { x: 0, y: closeModal ? deviceHeight * (down ? 1 : -1) : 0 },
      bounciness: 0,
      useNativeDriver: true,
    }).start();
    if (closeModal && onClose) {
      setTimeout(() => {
        onClose();
      }, 100);
    }
  };
  const animtion = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: Animated.event([null, { dy: animtion.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, gestureState) => {
        if (Math.abs(gestureState.vy) > 0.9) {
          reset(true, gestureState.vy > 0);
        } else {
          reset();
        }
      },
      onPanResponderTerminate: () => {
        reset();
      },
    })
  ).current;
  const onAnimatedRequestClose = () => {
    LayoutAnimation.configureNext(
      LayoutAnimation.create(
        150,
        LayoutAnimation.Types.easeInEaseOut,
        LayoutAnimation.Properties.opacity
      ),
      () => {
        if (onClose) {
          onClose();
        }
      }
    );
    if (onClose) {
      onClose();
    }
  };
  return (
    <Modal
      transparent
      animationType="fade"
      visible={isVisible}
      onRequestClose={onAnimatedRequestClose}
    >
      <View style={styles.wrapper} {...panResponder.panHandlers}>
        <Pressable
          style={styles.backgroundWrapper}
          onPress={() => reset(true, true)}
        >
          <BlurView style={styles.background} />
        </Pressable>
        <Animated.View
          style={{
            overflow: 'hidden',
            // flex: 1,
            transform: animtion.getTranslateTransform(),
          }}
        >
          <StyledText style={{ textAlign: 'center', color: colors.white }}>
            {title}
          </StyledText>
          <View style={styles.carouselWrapper}>
            <PageCarousel
              bulletColor={colors.white}
              initialScrollIndex={visibleTileIndex}
              width={carouselWidth}
            >
              {renderedTiles}
            </PageCarousel>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default ImageListModal;
