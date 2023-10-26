import { Pressable, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import CardFrame from '../CardFrame';
import CardContent from '../CardContent';
import CardContentOverlay from '../CardContentOverlay';
import { BookmarkIcon, ShareIcon, StyledText } from '@components';
import { styles } from './styles';

import FastImage from 'react-native-fast-image';

import type { Props } from './types';
import MuteIcon from '@components/oasis/Icon/MuteIcon';
import UnMuteIcon from '@components/oasis/Icon/UnMuteIcon';
import { useEffect, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, dimensions } from '@foundation';
import {
  useBookmarkMemeMutation,
  useBookmarkQuery,
  useDeleteBookmarkMutation,
  useFetchInitData,
  useSwipeableContent,
} from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { MemeSwipeableItem } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';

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
  onPress,
  isMutedGlobal,
  onChangeMute,
}: Props) => {
  const [isMuted, setIsMuted] = useState(isMutedGlobal);
  const { data: tagsForReportFlow = [] } = useFetchInitData({
    select: (data) => data.tagsForReportFlow,
  });
  const reportableTag = tagsForReportFlow[0].tagName;
  const l1_tags = data.tags.map((tag) => tag.name);
  const isVideo = data.type === 'video';
  const showButtons = !hideButtons;
  const onPressMute = () => {
    setIsMuted(!isMuted);
    if (onChangeMute) onChangeMute(!isMuted);
  };

  useEffect(() => {
    setIsMuted(isMutedGlobal);
  }, [isMutedGlobal]);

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
      onLongPress={() => {
        if (onLongPress) onLongPress();
      }}
      onPress={() => {
        if (onPress) onPress();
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
            onPressShare={onSharePress}
          />
          {data.handleName ? (
            <LinearGradient
              colors={[
                'rgba(0, 0, 0, 0.52)',
                'rgba(0, 0, 0, 0.23)',
                colors.transparent,
              ]}
              style={{
                width: '100%',
                height: 48,
                position: 'absolute',
                top: 0,
              }}
            >
              <View
                style={{
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  flexDirection: 'row',
                  top: 8,
                  right: 12,
                  gap: dimensions[1],
                }}
              >
                <FastImage
                  source={{ uri: data.platformUrl ?? '' }}
                  style={{ aspectRatio: 1, height: 16 }}
                />
                <StyledText style={{ color: colors.white }} variant="c1-m">
                  {data.handleName}
                </StyledText>
              </View>
            </LinearGradient>
          ) : null}
          {
            <View
              style={[
                styles.actionBar,
                {
                  backgroundColor: l1_tags.includes(reportableTag)
                    ? colors.red
                    : colors.transparent,
                },
              ]}
            >
              <View style={styles.actionButtons}>
                <Pressable onPress={onSharePress}>
                  <ShareIcon color={colors.white} size={dimensions[5]} />
                </Pressable>
                {/* TODO: Add bookmark functionality. */}
                {!!showButtons && (
                  <Pressable onPress={onBookmarkPress}>
                    <BookmarkIcon
                      color={colors.white}
                      size={dimensions[5]}
                      fillColor={
                        bookmarkId < 0 ? colors.transparent : colors.steelBlue
                      }
                    />
                  </Pressable>
                )}
              </View>
              {isVideo ? (
                <Pressable
                  style={{ backgroundColor: colors.transparent, padding: 8 }}
                  onPress={onPressMute}
                >
                  {isMuted ? (
                    <UnMuteIcon color={colors.white} size={dimensions[5]} />
                  ) : (
                    <MuteIcon color={colors.white} size={dimensions[5]} />
                  )}
                </Pressable>
              ) : null}
            </View>
          }
          {
            <LinearGradient
              end={{ x: 0, y: 1 }}
              start={{ x: 0, y: 0.75 }}
              style={styles.gradient}
              colors={[
                'rgba(0, 0, 0, 0)',
                'rgba(0, 0, 0, 0.288)',
                'rgba(0, 0, 0, 0.6264)',
              ]}
            />
          }
        </CardContentOverlay>
      </CardFrame>
    </Pressable>
  );
};

export default MemeCard;
