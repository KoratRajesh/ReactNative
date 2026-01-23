import * as Haptics from 'expo-haptics';

import { Animated, Pressable, StyleSheet, View } from 'react-native';
import {
  ForwardIcon,
  MuteIcon,
  NoAudioIcon,
  Show,
  StyledText,
  UnMuteIcon,
} from '@components';
import { colors, dimensions } from '@foundation';
import { interpolate, useAnimatedStyle } from 'react-native-reanimated';
import {
  useBookmarkMemeMutation,
  useDeleteBookmarkMutation,
  useSwipeableContent,
  useVideoPlayQuery,
} from '@hooks';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Blurhash } from 'react-native-blurhash';
import BookmarkPopupView from '../BookmarkPopupView';
import CardContent from '../CardContent';
import CardContentOverlay from '../CardContentOverlay';
import CardFrame from '../CardFrame';
import FastImage from '@d11/react-native-fast-image';
import MemeActionBar from '../MemeActionBar';
// import MemeReplayAction from '../MemeReplayAction';
import MemeReactionsBar from '../MemeReactionsBar';
import type { Props } from './types';
import { QueryKeyGenerator } from '@utils';
import ReAnimated from 'react-native-reanimated';
import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';
import { VideoRef } from 'react-native-video';
import { styles } from './styles';
import { useCardOffset } from '../../providers';
import { useQueryClient } from '@providers';

const ANIMATION_CUTOFF = 10;

/**
 * This card is meant to be used in the sub-tree of `Swipeable` component (available in
 * the parent directory). Because the `CardContentOverlay` component is used in this
 * component which uses `CardOffsetProvider` provided by the `Swipeable` component.
 */
const MemeCard = ({
  data,
  isFirst,
  swipeCutoffX,
  swipeCutoffY,
  onSharePress,
  hideButtons,
  onLongPress,
  setTotalPlayBackTime,
  isSwiping,
  onTapHandleName,
  onLolPress,
  onMehPress,
  onRelatePress,
}: Props) => {
  const isVideo = data.type === 'video';
  const videoRef = useRef<VideoRef>(null);
  const opacityAnimation = useRef(new Animated.Value(0)).current;
  const { offsetX, offsetY, doubleTapOpacity } = useCardOffset();
  const [cardHeight, setCardHeight] = useState(0);
  const [showBookmarkAdded, setShowBookmarkAdded] = useState(false);

  const hideBookmarkPopup = useCallback(() => setShowBookmarkAdded(false), []);

  const buttonOverlayStyles = useAnimatedStyle(() => {
    const opacityY = interpolate(
      offsetY.value,
      [ANIMATION_CUTOFF, -swipeCutoffY],
      [1, 0]
    );

    const opacityX = interpolate(
      offsetX.value,
      [-swipeCutoffX, ANIMATION_CUTOFF, swipeCutoffX],
      [0, 1, 0]
    );

    // Calculate the final opacity based on the maximum of opacityX and opacityY
    const opacity = Math.min(opacityX, opacityY);

    return {
      opacity,
    };
  });

  const bottomOverlayDoubleTapStyles = useAnimatedStyle(() => {
    return {
      opacity: 1 - doubleTapOpacity.value,
    };
  });

  const { data: isMuted } = useVideoPlayQuery({
    select: (data) => data.isMuted,
  });
  const queryClient = useQueryClient();
  const showButtons = !hideButtons;
  // const showReplay = data.type === 'video' && !hideButtons;

  const [autoPlayDisabled, setAutoPlayDisabled] = useState(false);
  const [isDoubleTap, setIsDoubleTap] = useState(false);
  const singleTapTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const handlePress = () => {
    if (isDoubleTap) {
      clearTimeout(singleTapTimeoutRef.current!);
      setIsDoubleTap(false);
    } else {
      setIsDoubleTap(true);
      singleTapTimeoutRef.current = setTimeout(() => {
        if (!isDoubleTap) onPressMeme();
        setIsDoubleTap(false);
      }, 300);
    }
  };

  const onPressMeme = useCallback(() => {
    if (data.type == 'video') {
      if (autoPlayDisabled) {
        setAutoPlayDisabled(false);
        return;
      }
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
  }, [data.type, isMuted, opacityAnimation, queryClient, autoPlayDisabled]);

  const client = useQueryClient();

  const { data: meme } = useSwipeableContent({
    select: (queryData) => {
      const list = queryData.list.filter((meme) => meme.id === data.id);
      if (list.length > 0) {
        return list[0];
      } else {
        return undefined;
      }
    },
    notifyOnChangeProps: ['data'],
  });
  const [bookmarkId, setBookmarkId] = useState(meme?.bookmarkId ?? -1);
  const { mutateAsync } = useBookmarkMemeMutation({});
  const deleteBookmarkMutation = useDeleteBookmarkMutation({});

  useEffect(() => {
    if (meme) {
      setBookmarkId(meme.bookmarkId ?? -1);
    }
  }, [meme]);

  useEffect(() => {
    if (
      data.autoplayVideo != null &&
      data.autoplayVideo != undefined &&
      !data.autoplayVideo
    ) {
      setAutoPlayDisabled(true);
    }
  }, [data.autoplayVideo]);

  const updateBookmarkState = useCallback(
    (postId, newBookmarkId, isBookmarked) => {
      client.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        (oldData: SwipeableContentQueryData) => {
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
  const onBookmarkPress = useCallback(async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      const postId = data.id;

      if (bookmarkId < 0) {
        setShowBookmarkAdded(true);
        const { bookmarkId } = await mutateAsync({
          postId,
        });
        setBookmarkId(bookmarkId);
        updateBookmarkState(postId, bookmarkId, true);
      } else {
        await deleteBookmarkMutation.mutateAsync({ bookmarkId });
        setBookmarkId(-1);
        updateBookmarkState(postId, -1, false);
      }
    } catch (error) {
      console.error('Error in onBookmarkPress:', error);
      // Handle the error as needed
    }
  }, [
    bookmarkId,
    data,
    deleteBookmarkMutation,
    mutateAsync,
    updateBookmarkState,
  ]);
  // const onReplayVideoPress = useCallback(async () => {
  //   AnalyticsManager.logEvent({
  //     eventType: EventEnum.FeedScreen,
  //     eventName: 'Replay Button',
  //   });
  //   if (videoRef.current) {
  //     videoRef.current.seek(0);
  //   }
  // }, []);

  const name = data.creatorDetails?.handleName ?? data.handleName ?? '';
  const handleName = name.length > 20 ? name.slice(0, 20) + '...' : name;
  return (
    <Pressable
      onLayout={(event) => setCardHeight(event.nativeEvent.layout.height)}
      onPress={handlePress}
      onLongPress={() => {
        if (onLongPress) onLongPress();
      }}
    >
      <CardFrame>
        <CardContentOverlay
          hideRelate={hideButtons}
          isFirstCard={isFirst}
          isVideo={isVideo}
          swipeCutoffX={swipeCutoffX}
          swipeCutoffY={swipeCutoffY}
        >
          <View style={styles.wrapper}>
            <Show when={!isVideo || (isVideo && !autoPlayDisabled)}>
              <Blurhash
                blurhash={data.blurhash}
                style={StyleSheet.absoluteFillObject}
              />
            </Show>
            {!isVideo || (isVideo && !autoPlayDisabled) ? (
              <CardContent
                ref={videoRef}
                // blurhash={data.blurhash}
                contentUrl={data.contentUrl}
                isFirst={isFirst}
                isMuted={isMuted}
                isVideo={isVideo}
                setTotalPlayBackTime={setTotalPlayBackTime}
                shouldPlayVideo={isFirst ? !autoPlayDisabled : false}
              />
            ) : (
              <FastImage
                resizeMode="contain"
                source={{ uri: data.thumbnailUrl }}
                style={[styles.memeImage, { opacity: isFirst ? 1 : 1 }]}
              />
            )}
          </View>
          <Show when={autoPlayDisabled ? isVideo && !isSwiping : false}>
            <View
              style={[
                styles.pressablePlay,
                {
                  top: cardHeight / 2 - dimensions[11] / 2,
                  backgroundColor: colors.common.transparent,
                },
              ]}
            >
              <FastImage
                source={require('@images/invite-flow/play-large.webp')}
                style={styles.playLargeIcon}
              />
            </View>
          </Show>
          <Animated.View
            style={[
              styles.pressablePlay,
              {
                opacity: opacityAnimation,
                top: cardHeight / 2 - dimensions[11] / 2,
              },
            ]}
          >
            <Show
              when={data.hasAudio}
              fallback={
                <NoAudioIcon
                  color={colors.common.white}
                  fillColor={colors.common.white}
                  size={dimensions[6]}
                />
              }
            >
              <Show
                when={!!isMuted}
                fallback={
                  <MuteIcon
                    color={colors.common.white}
                    fillColor={colors.common.white}
                    size={dimensions[6]}
                  />
                }
              >
                <UnMuteIcon
                  color={colors.common.white}
                  fillColor={colors.common.white}
                  size={dimensions[6]}
                  strokeWidth={0.3}
                />
              </Show>
            </Show>
          </Animated.View>
        </CardContentOverlay>
      </CardFrame>
      <Show animate delay={100} when={data.bucket !== 'exhaustion' && isFirst}>
        <ReAnimated.View
          style={[bottomOverlayDoubleTapStyles, buttonOverlayStyles]}
        >
          <MemeActionBar
            isBookmarked={bookmarkId > 0}
            showButtons={showButtons}
            onBookmarkPress={onBookmarkPress}
            onMenuPress={onLongPress}
            onSharePress={onSharePress}
          />
          <MemeReactionsBar
            onLolPress={onLolPress}
            onMehPress={onMehPress}
            onRelatePress={onRelatePress}
          />
          {/* <Show when={showReplay}>
            <MemeReplayAction onReplayPress={onReplayVideoPress} />
          </Show> */}
        </ReAnimated.View>
      </Show>
      <BookmarkPopupView
        isVisible={showBookmarkAdded}
        onHide={hideBookmarkPopup}
      />
      <Show when={!!data.handleName && isFirst}>
        <ReAnimated.View
          style={[
            styles.topGradient,
            bottomOverlayDoubleTapStyles,
            buttonOverlayStyles,
          ]}
        >
          <Pressable style={styles.IGhandle} onPress={onTapHandleName}>
            <Show
              when={!!data.creatorDetails}
              fallback={
                <FastImage
                  source={{ uri: data.platformMemeCardUrl ?? '' }}
                  style={styles.handleImage}
                />
              }
            >
              <Show
                when={!!data.creatorDetails?.profilePhoto}
                fallback={
                  <View style={styles.creatorFallbackView}>
                    <FastImage
                      resizeMode="contain"
                      source={require('@images/UGCFlow/featured-avtar.webp')}
                      style={styles.creatorFallbackImage}
                    />
                  </View>
                }
              >
                <View style={styles.creatorAvtar}>
                  <FastImage
                    resizeMode="contain"
                    source={require('@images/UGCFlow/fc-frame.webp')}
                    style={styles.creatorImageFrame}
                  />
                  <FastImage
                    resizeMode="cover"
                    source={{ uri: data.creatorDetails?.profilePhoto ?? '' }}
                    style={styles.creatorPhoto}
                  />
                </View>
              </Show>
            </Show>
            <StyledText
              numberOfLines={1}
              style={styles.handleName}
              variant="b2-m"
            >
              {handleName}
            </StyledText>
            <Show when={!!data.creatorDetails}>
              <FastImage
                source={require('@images/profile-verification-screen/bw-tick.webp')}
                style={styles.handleVerifiedIcon}
              />
            </Show>
            <ForwardIcon color={colors.background.white} size={12} />
          </Pressable>
        </ReAnimated.View>
      </Show>
    </Pressable>
  );
};

export default MemeCard;
