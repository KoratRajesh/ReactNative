import { ResizeMode, Video, VideoRef } from 'react-native-video';
import {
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
} from 'react-native';
import { colors, dimensions } from '@foundation';
import { useCallback, useRef, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
import type { Props } from './types';
import styles from './styles';
import { useAuth } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Media } from '@types';
const SCREEN_WIDTH = Dimensions.get('window').width;

const MessageMediaScreen = ({ navigation, route }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const authToken = useAuth((auth) => auth.token);
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[8], bottom),
    paddingTop: Math.max(top, dimensions[14]),
  };
  const [isMuted, setIsMuted] = useState(false);
  const { media, mediaList, initialIndex = 0 } = route.params;

  const isMultiMedia = mediaList && mediaList.length > 1;
  const items = isMultiMedia ? mediaList! : [media];

  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const currentMedia = items[currentIndex];
  const isVideo = currentMedia.type === 'video';
  const dismissScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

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

  const touchY = useRef(0);

  const onMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const newIndex = Math.round(
      event.nativeEvent.contentOffset.x / SCREEN_WIDTH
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
          width: SCREEN_WIDTH,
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
            <StyledText style={{ color: colors.common.white }}>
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
        style={[styles.wrapper, wrapperStyle]}
        onTouchStart={(e) => (touchY.current = e.nativeEvent.pageY)}
        onTouchEnd={(e) => {
          if (touchY.current - e.nativeEvent.pageY < -20) {
            navigation.pop();
          }
        }}
      >
        <View style={styles.headerWrapper}>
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
                {`${currentIndex + 1}/${items.length} photos`}
              </StyledText>
            </View>
          ) : null}

          {!isMultiMedia && currentMedia.isViewOnce ? (
            <Pressable
              style={{ position: 'absolute', right: dimensions[5] }}
              onPress={onPressViewOnce}
            >
              <ViewOnceIcon color={colors.common.white} size={20} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.mediaWrapper}>
          {isMultiMedia ? (
            <FlatList
              horizontal
              pagingEnabled
              data={items}
              initialScrollIndex={initialIndex}
              keyExtractor={(_, index) => index.toString()}
              renderItem={renderItem}
              showsHorizontalScrollIndicator={false}
              getItemLayout={(_, index) => ({
                length: SCREEN_WIDTH,
                offset: SCREEN_WIDTH * index,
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
