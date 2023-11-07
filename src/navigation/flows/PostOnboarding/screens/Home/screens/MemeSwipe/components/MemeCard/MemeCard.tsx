import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Haptics from 'expo-haptics';
import { BlurView } from 'expo-blur';
import { MuteIcon, Show, StyledText, UnMuteIcon } from '@components';
import { colors, dimensions } from '@foundation';
import {
  useBookmarkMemeMutation,
  useBookmarkQuery,
  useDeleteBookmarkMutation,
  useSwipeableContent,
  useVideoPlayQuery,
} from '@hooks';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { MemeSwipeableItem } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';

import CardFrame from '../CardFrame';
import CardContent from '../CardContent';
import CardContentOverlay from '../CardContentOverlay';
import { styles } from './styles';
import type { Props } from './types';
import MemeActionBar from '../MemeActionBar';
import { useCardOffset } from '../../providers';
import { interpolate, useAnimatedStyle } from 'react-native-reanimated';
import ReAnimated from 'react-native-reanimated';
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
}: Props) => {
  const isVideo = data.type === 'video';
  const opacityAnimation = useRef(new Animated.Value(0)).current;
  const { offsetX, offsetY } = useCardOffset();
  const [cardHeight, setCardHeight] = useState(0);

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

  const { data: isMuted } = useVideoPlayQuery({
    select: (data) => data.isMuted,
  });
  const queryClient = useQueryClient();
  const showButtons = !hideButtons;

  const onPressMeme = useCallback(() => {
    if (data.type == 'video') {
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
  }, [data.type, isMuted, opacityAnimation, queryClient]);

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

  const { refetch: fetchBookmarks } = useBookmarkQuery();

  const [bookmarkId, setBookmarkId] = useState(meme?.bookmarkId ?? -1);
  const saveBookmarkMutation = useBookmarkMemeMutation({
    onSuccess: () => fetchBookmarks(),
  });
  const deleteBookmarkMutation = useDeleteBookmarkMutation({});

  useEffect(() => {
    if (meme) {
      setBookmarkId(meme.bookmarkId ?? -1);
    }
  }, [meme]);

  const onBookmarkPress = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.FeedScreen,
      eventName: 'Share Button',
      properties: { memeId: meme?.id ?? -1 },
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (bookmarkId < 0) {
      const postId = data.id;
      const { bookmarkId } = await saveBookmarkMutation.mutateAsync({ postId });
      setBookmarkId(bookmarkId);
      client.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        (oldData: any) => {
          const newData = oldData.list.filter(
            (item: MemeSwipeableItem) => item.id === postId
          )[0] as MemeSwipeableItem;
          const old = oldData.list.filter(
            (item: MemeSwipeableItem) => item.id !== postId
          );
          return {
            ...oldData,
            list: [
              {
                ...newData,
                bookmarkId,
                isBookmarked: true,
              },
              ...old,
            ],
          };
        }
      );
    } else {
      await deleteBookmarkMutation.mutateAsync({ bookmarkId });
      setBookmarkId(-1);
      client.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        (oldData: any) => {
          const newData = oldData.list.filter(
            (item: MemeSwipeableItem) => item.id === data.id
          )[0] as MemeSwipeableItem;
          const old = oldData.list.filter(
            (item: MemeSwipeableItem) => item.id !== data.id
          );
          return {
            ...oldData,
            list: [
              {
                ...newData,
                bookmarkId: -1,
                isBookmarked: false,
              },
              ...old,
            ],
          };
        }
      );
    }
  };

  return (
    <Pressable
      onLayout={(event) => setCardHeight(event.nativeEvent.layout.height)}
      onPress={onPressMeme}
      onLongPress={() => {
        if (onLongPress) onLongPress();
      }}
    >
      <CardFrame>
        <CardContentOverlay
          hideRelate={hideButtons}
          swipeCutoffX={swipeCutoffX}
          swipeCutoffY={swipeCutoffY}
        >
          {/* TODO: Replace hardcoded blurhash value with actual value. */}
          <CardContent
            blurhash={data.blurhash}
            contentUrl={data.contentUrl}
            isMuted={isMuted}
            isVideo={isVideo}
            shouldPlayVideo={isFirst}
          />
          <Show when={!!data.handleName}>
            <View style={styles.topGradient}>
              <BlurView
                intensity={100}
                style={{ borderRadius: 20 }}
                tint="dark"
              >
                <View style={styles.IGhandle}>
                  <FastImage
                    source={{ uri: data.platformUrl ?? '' }}
                    style={{ aspectRatio: 1, height: 16 }}
                  />
                  <StyledText style={{ color: colors.white }} variant="c1-m">
                    {data.handleName}
                  </StyledText>
                </View>
              </BlurView>
            </View>
          </Show>
          <ReAnimated.View style={[{ zIndex: 1 }, buttonOverlayStyles]}>
            <MemeActionBar
              showButtons={showButtons}
              bookmarkFillColor={
                bookmarkId < 0 ? colors.transparent : colors.steelBlue
              }
              onBookmarkPress={onBookmarkPress}
              onSharePress={onSharePress}
            />
          </ReAnimated.View>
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
              when={!isMuted}
              fallback={
                <UnMuteIcon
                  color={colors.white}
                  fillColor={colors.white}
                  size={dimensions[6]}
                />
              }
            >
              <MuteIcon
                color={colors.white}
                fillColor={colors.white}
                size={dimensions[6]}
              />
            </Show>
          </Animated.View>
        </CardContentOverlay>
      </CardFrame>
    </Pressable>
  );
};

export default MemeCard;
