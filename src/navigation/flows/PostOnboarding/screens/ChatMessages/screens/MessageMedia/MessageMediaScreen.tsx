import * as Haptics from 'expo-haptics';
import { ResizeMode, Video, VideoRef } from 'react-native-video';
import {
  ArrowIcon,
  BackWithShaftIcon,
  BookmarkIcon,
  MuteIcon,
  PauseIcon,
  PlayIcon,
  ShareIcon,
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
  ActivityIndicator,
} from 'react-native';
import { colors, dimensions } from '@foundation';
import { useCallback, useEffect, useRef, useState, useMemo } from 'react';

import FastImage from '@d11/react-native-fast-image';
import type { Props } from './types';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Media } from '@types';
import ScreenGuard from 'react-native-screenguard';
import {
  useAuth,
  useBookmarkMemeMutation,
  useDeleteBookmarkMutation,
  useSwipeableContent,
} from '@hooks';
import { MemeShareSheet } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/components';
import {
  MemeShareSheetProvider,
  useMemeShareSheet,
} from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/providers';
import Toast from 'react-native-toast-message';
import usePostMetricsQuery, {
  PostMetrics,
} from '@hooks/memeData/usePostMetricsQuery';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';

const INITIAL_SCREEN_WIDTH = Dimensions.get('window').width;

type MediaViewerProps = Props & {
  onShare?: () => void;
};
const MediaViewer = ({ navigation, route, onShare }: MediaViewerProps) => {
  const { top } = useSafeAreaInsets();
  const authToken = useAuth((auth) => auth.token);
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const [isMuted, setIsMuted] = useState(false);
  const { media, mediaList, initialIndex = 0, postId } = route.params;

  const isMultiMedia = mediaList && mediaList.length > 1;
  const items = isMultiMedia ? mediaList! : [media];

  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [screenWidth, setScreenWidth] = useState(INITIAL_SCREEN_WIDTH);
  const [loadingImages, setLoadingImages] = useState<Record<string, boolean>>(
    {}
  );
  const currentMedia = items[currentIndex];
  const isVideo = currentMedia.type === 'video';
  const dismissScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const onLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width } = event.nativeEvent.layout;
      if (width && width !== screenWidth) {
        setScreenWidth(width);
      }
    },
    [screenWidth]
  );
  const videoRef = useRef<VideoRef>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showViewOnceModal, setShowViewOnceModal] = useState(false);

  const client = useQueryClient();
  const { data: swipeableContent } = useSwipeableContent({
    enabled: !!postId,
  });
  const cachedMeme = useMemo(() => {
    if (!postId) return undefined;
    return swipeableContent?.list?.find((item) => item.id === postId);
  }, [swipeableContent, postId]);

  const [localBookmarkId, setLocalBookmarkId] = useState(-1);
  const [localIsBookmarked, setLocalIsBookmarked] = useState(false);

  const bookmarkId = cachedMeme ? cachedMeme.bookmarkId ?? -1 : localBookmarkId;
  const isBookmarked = cachedMeme
    ? cachedMeme.isBookmarked ?? false
    : localIsBookmarked;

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
    if (!isPlaying) playVideo();
    else pauseVideo();
  };

  const onPressViewOnce = useCallback(() => {
    setShowViewOnceModal(true);
  }, []);

  useEffect(() => {
    if (!currentMedia?.isViewOnce) return;
    ScreenGuard.register({ backgroundColor: '#000000' });
    const unsubscribeBeforeRemove = navigation.addListener(
      'beforeRemove',
      () => {
        ScreenGuard.unregister();
      }
    );
    // Also release on blur as a safety net.
    const unsubscribeBlur = navigation.addListener('blur', () => {
      ScreenGuard.unregister();
    });
    return () => {
      ScreenGuard.unregister();
      unsubscribeBeforeRemove();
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
  const { data: postMetricsData } = usePostMetricsQuery({
    enabled: !!postId,
    postId: postId || 0,
  });
  const bookMarkCount = useMemo(() => {
    return postMetricsData?.bookmarkCount ?? 0;
  }, [postMetricsData?.bookmarkCount]);

  const shareCount = useMemo(() => {
    return postMetricsData?.shareCount ?? 0;
  }, [postMetricsData?.shareCount]);

  // ── Bookmark ────────────────────────────────────────────────────────────────
  const deleteBookmarkMutation = useDeleteBookmarkMutation({});
  const { mutateAsync } = useBookmarkMemeMutation({
    onSuccess: () => {
      Toast.show({
        type: 'successToast',
        text1: 'Bookmarked!',
        text2: 'Post added to your bookmarks',
      });
    },
    onError: () => {
      Toast.show({
        type: 'warningToast',
        text1: 'Failed to bookmark. Please try again.',
      });
    },
  });

  const updateBookmarkState = useCallback(
    (postId, newBookmarkId, isBookmarked) => {
      client.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        (oldData: SwipeableContentQueryData | undefined) => {
          if (!oldData || !oldData.list) return oldData;
          const updatedList = oldData.list.map((item) => {
            if (item.id === postId) {
              return {
                ...item,
                bookmarkId: newBookmarkId,
                isBookmarked: isBookmarked,
              };
            }
            return item;
          });

          return {
            ...oldData,
            list: updatedList,
          };
        }
      );
    },
    [client]
  );

  const handleBookmark = useCallback(async () => {
    if (!postId) return;
    const previousBookmarkId = bookmarkId;
    const previousIsBookmarked = isBookmarked;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      if (!isBookmarked) {
        // Optimistically show bookmarked state
        setLocalBookmarkId(-1);
        setLocalIsBookmarked(true);
        updateBookmarkState(postId, -1, true);
        client.setQueryData(
          QueryKeyGenerator.PostMetrics(postId),
          (oldData: PostMetrics | undefined) => {
            if (!oldData) return { bookmarkCount: 1, shareCount: 0 };
            return {
              ...oldData,
              bookmarkCount: (oldData.bookmarkCount ?? 0) + 1,
            };
          }
        );
        const { bookmarkId: newBookmarkId } = await mutateAsync({
          postId,
        });
        setLocalBookmarkId(newBookmarkId);
        updateBookmarkState(postId, newBookmarkId, true);
      } else {
        // Optimistically remove bookmarked state
        setLocalBookmarkId(-1);
        setLocalIsBookmarked(false);
        updateBookmarkState(postId, -1, false);
        client.setQueryData(
          QueryKeyGenerator.PostMetrics(postId),
          (oldData: PostMetrics | undefined) => {
            if (!oldData) return { bookmarkCount: 0, shareCount: 0 };
            return {
              ...oldData,
              bookmarkCount: Math.max(0, (oldData.bookmarkCount ?? 0) - 1),
            };
          }
        );
        await deleteBookmarkMutation.mutateAsync({ bookmarkId });
      }
    } catch (error) {
      console.error('Error in onBookmarkPress:', error);
      setLocalBookmarkId(previousBookmarkId);
      setLocalIsBookmarked(previousIsBookmarked);
      updateBookmarkState(postId, previousBookmarkId, previousIsBookmarked);
    }
  }, [
    bookmarkId,
    isBookmarked,
    deleteBookmarkMutation,
    mutateAsync,
    postId,
    updateBookmarkState,
    client,
  ]);

  // ── Render item ─────────────────────────────────────────────────────────────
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
            <View
              style={{
                flex: 1,
                width: '100%',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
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
                onLoadEnd={() => {
                  setLoadingImages((prev) => ({ ...prev, [item.url]: false }));
                }}
                onLoadStart={() => {
                  setLoadingImages((prev) => ({ ...prev, [item.url]: true }));
                }}
              />
              {loadingImages[item.url] ? (
                <ActivityIndicator
                  color={colors.background.tidalGreen}
                  size="large"
                  style={{ position: 'absolute' }}
                />
              ) : null}
            </View>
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
        {/* Header */}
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
        {/* Media area */}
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
        {/* Video controls */}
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
        {/* Multi-media pagination arrows */}
        <Show
          fallback={<View style={{ height: postId ? 0 : dimensions[5] }} />}
          when={items?.length > 1}
        >
          <View style={styles.footerView}>
            <Pressable
              disabled={currentIndex === 0}
              style={[styles.prevBtn, { opacity: currentIndex !== 0 ? 1 : 0 }]}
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
                { opacity: currentIndex < items?.length - 1 ? 1 : 0 },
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
        {/* ── Bookmark + Share action bar (only when postMeta is provided) ── */}
        {postId ? (
          <View style={styles.footerActionsWrapper}>
            {currentMedia?.caption ? <View style={styles.divider} /> : null}
            <Pressable style={styles.actionButton} onPress={handleBookmark}>
              <BookmarkIcon
                color={colors.common.white}
                size={dimensions[5]}
                fillColor={
                  isBookmarked ? colors.common.white : colors.common.transparent
                }
              />
              <Show when={bookMarkCount > 1}>
                <StyledText style={styles.actionLabel} variant="b2">
                  {bookMarkCount}
                </StyledText>
              </Show>
            </Pressable>
            <Pressable style={styles.actionButton} onPress={onShare}>
              <ShareIcon color={colors.common.white} size={dimensions[5]} />
              <Show when={shareCount > 0}>
                <StyledText style={styles.actionLabel} variant="b2">
                  {shareCount}
                </StyledText>
              </Show>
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
const MediaViewerWithShare = (props: Props) => {
  const { showSheet } = useMemeShareSheet();
  const {
    media,
    mediaList,
    initialIndex = 0,
    postId,
  } = props?.route?.params ?? {};

  const isMultiMedia = mediaList && mediaList.length > 1;
  const items = isMultiMedia ? mediaList! : [media];

  const currentMedia = items[initialIndex];
  const isVideo = currentMedia.type === 'video';

  const handleShare = useCallback(() => {
    if (!postId) return;
    showSheet({
      id: postId,
      shareUrl: currentMedia.url,
      type: isVideo ? 'video' : 'image',
      screen: 'Message Preview',
      flow: 'post',
      shareThumbnailUrl: currentMedia.url,
    });
  }, [currentMedia.url, isVideo, postId, showSheet]);

  return <MediaViewer {...props} onShare={handleShare} />;
};

const MessageMediaScreen = (props: Props) => {
  const { postId } = props?.route?.params || {};
  const client = useQueryClient();
  const handleShareSubmit = useCallback(() => {
    if (!postId) return;
    client.setQueryData(
      QueryKeyGenerator.PostMetrics(postId),
      (oldData: PostMetrics | undefined) => {
        if (!oldData) return { bookmarkCount: 0, shareCount: 1 };
        return {
          ...oldData,
          shareCount: (oldData.shareCount ?? 0) + 1,
        };
      }
    );
  }, [client, postId]);

  if (postId) {
    return (
      <MemeShareSheetProvider
        SheetComponent={MemeShareSheet}
        onSubmit={handleShareSubmit}
      >
        <MediaViewerWithShare {...props} />
      </MemeShareSheetProvider>
    );
  }
  return <MediaViewer {...props} />;
};

export default MessageMediaScreen;
