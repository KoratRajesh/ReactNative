import { ResizeMode, Video, VideoRef } from 'react-native-video';
import {
  ArrowIcon,
  BackWithShaftIcon,
  MuteIcon,
  PauseIcon,
  PlayIcon,
  Show,
  StyledText,
  UnMuteIcon,
  ViewOnceIcon,
  ViewOnceNudge,
} from '@components';
import {
  Platform,
  Pressable,
  View,
  FlatList,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
  LayoutChangeEvent,
} from 'react-native';
import { colors, dimensions } from '@foundation';
import { useCallback, useEffect, useRef, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
import type { Props } from './types';
import styles from './styles';
import { useAuth } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Media } from '@types';
import * as ScreenCapture from 'expo-screen-capture';

const INITIAL_SCREEN_WIDTH = Dimensions.get('window').width;

const MessageMediaScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const authToken = useAuth((auth) => auth.token);
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };
  const [isMuted, setIsMuted] = useState(false);
  const { media, mediaList, initialIndex = 0 } = route.params;

  const isMultiMedia = mediaList && mediaList.length > 1;
  const items = isMultiMedia ? mediaList! : [media];

  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [screenWidth, setScreenWidth] = useState(INITIAL_SCREEN_WIDTH);
  const currentMedia = items[currentIndex];
  const isVideo = currentMedia.type === 'video';
  const dismissScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width } = event.nativeEvent.layout;
      if (width && width !== screenWidth) {
        setScreenWidth(width);
      }
    },
    [screenWidth]
  );

  console.log('media', media);

  const videoRef = useRef<VideoRef>(null);

  const pauseVideo = async () => {
    if (videoRef.current) {
      videoRef.current?.pause();
      setIsPlaying(false);
    }
  };
  const playVideo = () => {
    videoRef.current?.resume();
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

  const [showViewOnceModal, setShowViewOnceModal] = useState(false);
  const onPressViewOnce = useCallback(() => {
    setShowViewOnceModal(true);
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const handleFocus = () => {
      if (!currentMedia?.isViewOnce) return;
      timer = setTimeout(() => {
        ScreenCapture.preventScreenCaptureAsync().catch(console.error);
      }, 350);
    };
    const handleBlur = () => {
      if (timer) {
        clearTimeout(timer);
        timer = undefined;
      }
      ScreenCapture.allowScreenCaptureAsync().catch(console.error);
    };
    const unsubscribeFocus = navigation.addListener('focus', handleFocus);
    const unsubscribeBlur = navigation.addListener('blur', handleBlur);
    return () => {
      handleBlur();
      unsubscribeFocus();
      unsubscribeBlur();
    };
  }, [currentMedia?.isViewOnce, navigation]);

  const touchY = useRef(0);
  const touchX = useRef(0);
  const flatListRef = useRef<FlatList<Media>>(null);
  const onTapBackward = () => {
    if (currentIndex > 0) {
      const nextIndex = currentIndex - 1;
      setCurrentIndex(nextIndex);
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
    }
  };

  const onTapForward = () => {
    if (currentIndex < items.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
    }
  };

  const onMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const newIndex = Math.round(
      event.nativeEvent.contentOffset.x / screenWidth
    );
    if (newIndex !== currentIndex) {
      setCurrentIndex(newIndex);
    }
  };
  const renderItem = ({ item }: { item: Media }) => {
    const isItemVideo = item.type === 'video';
    const isBase64 = item.type === 'image/b64';
    return (
      <View
        style={{
          width: screenWidth,
          height: '100%',
          justifyContent: 'center',
        }}
      >
        <Show
          when={isItemVideo}
          fallback={
            <FastImage
              resizeMode="contain"
              style={styles.image}
              source={{
                uri: isBase64
                  ? `data:image/png;base64,${item.base64}`
                  : item.url,
                headers:
                  Platform.OS == 'android'
                    ? { Authorization: authToken ?? '' }
                    : {},
              }}
            />
          }
        >
          <View />
          <Video
            ref={videoRef}
            repeat
            muted={isMuted}
            paused={!isPlaying}
            progressUpdateInterval={16}
            resizeMode={ResizeMode.CONTAIN}
            source={{ uri: item.url }}
            style={styles.image}
          />
        </Show>
        {item.caption ? (
          <View style={styles.captionWrapper}>
            <StyledText
              style={{ color: colors.common.white, textAlign: 'center' }}
            >
              {item.caption}
            </StyledText>
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <>
      <View
        style={styles.wrapper}
        onLayout={onLayout}
        onTouchEnd={(e) => {
          const deltaY = e.nativeEvent.pageY - touchY.current;
          const deltaX = e.nativeEvent.pageX - touchX.current;
          if (deltaY > 80 && Math.abs(deltaY) > Math.abs(deltaX)) {
            dismissScreen();
          }
        }}
        onTouchStart={(e) => {
          touchY.current = e.nativeEvent.pageY;
          touchX.current = e.nativeEvent.pageX;
        }}
      >
        <View style={[styles.headerWrapper, wrapperStyle]}>
          <Pressable style={styles.backBtn} onPress={dismissScreen}>
            <BackWithShaftIcon
              color={colors.common.white}
              size={dimensions[4]}
              strokeWidth={2}
            />
          </Pressable>
          {isMultiMedia ? (
            <View style={{ alignItems: 'center', flex: 1, marginLeft: -32 }}>
              <StyledText
                style={{ color: colors.typography.typoSecondary }}
                variant="b1"
              >
                {`${currentIndex + 1}/${items.length} media`}
              </StyledText>
            </View>
          ) : null}

          {!isMultiMedia && currentMedia.isViewOnce ? (
            <Pressable
              style={{ position: 'absolute', right: dimensions[5], bottom: 16 }}
              onPress={onPressViewOnce}
            >
              <ViewOnceIcon color={colors.common.white} size={20} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.mediaWrapper}>
          {isMultiMedia ? (
            <FlatList
              ref={flatListRef}
              horizontal
              pagingEnabled
              data={items}
              initialScrollIndex={initialIndex}
              keyExtractor={(_, index) => index.toString()}
              renderItem={renderItem}
              showsHorizontalScrollIndicator={false}
              getItemLayout={(_, index) => ({
                length: screenWidth,
                offset: screenWidth * index,
                index,
              })}
              onMomentumScrollEnd={onMomentumScrollEnd}
            />
          ) : (
            renderItem({ item: currentMedia })
          )}
        </View>
        {isVideo && !isMultiMedia ? (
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
        <Show
          fallback={<View style={{ height: dimensions[5] }} />}
          when={items?.length > 1}
        >
          <View style={styles.footerView}>
            <Pressable
              disabled={currentIndex === 0}
              style={[
                styles.prevBtn,
                {
                  opacity: currentIndex !== 0 ? 1 : 0,
                },
              ]}
              onPress={onTapBackward}
            >
              <ArrowIcon
                color={colors.background.tidalGreen}
                size={dimensions[4]}
              />
            </Pressable>
            <Pressable
              disabled={currentIndex >= items?.length - 1}
              style={[
                styles.nextBtn,
                {
                  opacity: currentIndex < items?.length - 1 ? 1 : 0,
                },
              ]}
              onPress={onTapForward}
            >
              <ArrowIcon
                color={colors.background.tidalGreen}
                size={dimensions[4]}
              />
            </Pressable>
          </View>
        </Show>
      </View>
      <ViewOnceNudge
        isForInfo
        footerComponent={null}
        isVisible={showViewOnceModal}
        onClose={() => setShowViewOnceModal(false)}
      />
    </>
  );
};

export default MessageMediaScreen;
