import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Haptics from 'expo-haptics';

import {
  MuteIcon,
  NoAudioIcon,
  Show,
  StyledText,
  UnMuteIcon,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useBookmarkMemeMutation,
  useDeleteBookmarkMutation,
  useSwipeableContent,
  useVideoPlayQuery,
} from '@hooks';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

import CardFrame from '../CardFrame';
import CardContent from '../CardContent';
import CardContentOverlay from '../CardContentOverlay';
import { styles } from './styles';
import type { Props } from './types';
import MemeActionBar from '../MemeActionBar';
import { useCardOffset } from '../../providers';
import { interpolate, useAnimatedStyle } from 'react-native-reanimated';
import ReAnimated from 'react-native-reanimated';
import { Video } from 'expo-av';
import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';
import { AnalyticsManager, EventEnum } from '@managers';
import MemeActionButtons from '../MemeActionButtons';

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
  onLolPress,
  onCringePress,
  onMehPress,
  onRelatePress,
  onWowPress,
}: Props) => {
  const isVideo = data.type === 'video';
  const videoRef = useRef<Video>(null);
  const opacityAnimation = useRef(new Animated.Value(0)).current;
  const { offsetX, offsetY, doubleTapOpacity } = useCardOffset();
  const [cardHeight, setCardHeight] = useState(0);
  const buttonOverlayStyles = useAnimatedStyle(() => {
    const opacityY =
      offsetY.value == 0
        ? 1
        : interpolate(offsetY.value, [ANIMATION_CUTOFF, -swipeCutoffY], [1, 0]);
    const opacityX =
      offsetX.value == 0
        ? 1
        : interpolate(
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
  const showButtons = {
    shareAndBookmark: !hideButtons,
    replay: data.type === 'video' && !hideButtons,
  };
  const [autoPlayDisabled, setAutoPlayDisabled] = useState(false);
  const [isDoubleTap, setIsDoubleTap] = useState(false);
  const singleTapTimeoutRef = useRef<NodeJS.Timeout | null>(null);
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
  const onReplayVideoPress = useCallback(async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.FeedScreen,
      eventName: 'Replay Button',
    });
    if (videoRef.current) {
      videoRef.current.replayAsync();
    }
  }, []);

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
          {/* TODO: Replace hardcoded blurhash value with actual value. */}

          {!isVideo || (isVideo && !autoPlayDisabled) ? (
            <CardContent
              ref={videoRef}
              blurhash={data.blurhash}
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
              style={styles.imageMemeCard}
            />
          )}

          <Show when={!!data.handleName}>
            <View style={styles.topGradient}>
              <View style={styles.IGhandle}>
                <FastImage
                  source={{ uri: data.platformUrl ?? '' }}
                  style={{ aspectRatio: 1, height: 16 }}
                />
                <StyledText
                  style={{ color: colors.common.white }}
                  variant="c1-m"
                >
                  {data.handleName}
                </StyledText>
              </View>
            </View>
          </Show>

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
                style={{
                  height: 60,
                  width: 60,
                }}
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
      <Show when={isFirst}>
        <ReAnimated.View
          style={[bottomOverlayDoubleTapStyles, buttonOverlayStyles]}
        >
          <MemeActionBar
            showButtons={showButtons}
            bookmarkFillColor={
              bookmarkId < 0
                ? colors.common.transparent
                : colors.primary.yaleBlue
            }
            onBookmarkPress={onBookmarkPress}
            onReplayPress={onReplayVideoPress}
            onSharePress={onSharePress}
          />
        </ReAnimated.View>
      </Show>
      <Show when={isFirst}>
        <View style={styles.memeActionButtonsWrap}>
          <ReAnimated.View style={buttonOverlayStyles}>
            <MemeActionButtons
              onClosePress={() => {}}
              onCringePress={onCringePress}
              onLolPress={onLolPress}
              onMehPress={onMehPress}
              onMenuPress={() => {}}
              onRelatePress={onRelatePress}
              onWowPress={onWowPress}
            />
          </ReAnimated.View>
        </View>
      </Show>
    </Pressable>
  );
};

export default MemeCard;
