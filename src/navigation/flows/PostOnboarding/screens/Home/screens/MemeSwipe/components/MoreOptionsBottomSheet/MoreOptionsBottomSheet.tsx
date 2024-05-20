import * as Haptics from 'expo-haptics';

import {
  BookmarkIcon,
  Divider,
  InfoIcon,
  ReportIcon,
  ShareIcon,
  StyledText,
} from '@components';

import { colors, dimensions } from '@foundation';
import {
  useBookmarkMemeMutation,
  useDeleteBookmarkMutation,
  useSwipeableContent,
} from '@hooks';
import { useQueryClient } from '@providers';
import { MemeSwipeableItem } from '@types';
import { QueryKeyGenerator } from '@utils';
import { Pressable, View } from 'react-native';
import { useMemeShareSheet } from '../../providers';
import styles from './styles';
import { AnalyticsManager, EventEnum } from '@managers';
import { logMessage } from '@embrace-io/react-native';

const MoreOptionsBottomSheet = ({
  item,
  onPressReport,
  onPresShare,
  onPressMemeReason,
}: {
  item: MemeSwipeableItem | null | undefined;
  onPressReport: () => void;
  onPresShare: () => void;
  onPressMemeReason: () => void;
}) => {
  const { data: meme } = useSwipeableContent({
    select: (queryData) => {
      if (!queryData) return undefined;
      const list = queryData.list.filter((meme) => meme.id === item?.id);
      if (list.length > 0) {
        return list[0];
      } else {
        return undefined;
      }
    },
    notifyOnChangeProps: ['data'],
  });

  const client = useQueryClient();
  const { showSheet: showMemeShareSheet } = useMemeShareSheet();
  const saveBookmarkMutation = useBookmarkMemeMutation({});
  const deleteBookmarkMutation = useDeleteBookmarkMutation({});

  const handleMemeReason = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeBottomSheet,
      eventName: 'Why are you seeing this meme?',
      properties: {
        memeId: item?.id ?? -1,
      },
    });
    onPressMemeReason();
  };

  const handleReport = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeBottomSheet,
      eventName: 'Report',
      properties: {
        memeId: item?.id ?? -1,
      },
    });
    onPressReport();
  };

  const handleBookmark = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeBottomSheet,
      eventName: 'Bookmark',
      properties: {
        memeId: item?.id ?? -1,
      },
    });
    if (!meme?.id) {
      logMessage('invalid post id', 'warning', { ...meme });
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (meme?.isBookmarked) {
      deleteBookmarkMutation.mutateAsync({ bookmarkId: meme.bookmarkId ?? -1 });
      client.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (oldData: any) => {
          const newData = oldData.list.filter(
            (item: MemeSwipeableItem) => item.id === meme.id
          )[0] as MemeSwipeableItem;
          const old = oldData.list.filter(
            (item: MemeSwipeableItem) => item.id !== meme.id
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
    } else {
      if (!meme?.id) return;
      const { bookmarkId } = await saveBookmarkMutation.mutateAsync({
        postId: meme?.id ?? -1,
      });
      client.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (oldData: any) => {
          const newData = oldData.list.filter(
            (item: MemeSwipeableItem) => item.id === meme?.id
          )[0] as MemeSwipeableItem;
          const old = oldData.list.filter(
            (item: MemeSwipeableItem) => item.id !== meme?.id
          );
          return {
            ...oldData,
            list: newData
              ? [
                  {
                    ...newData,
                    bookmarkId,
                    isBookmarked: true,
                  },
                  ...old,
                ]
              : [...old],
          };
        }
      );
    }
  };

  return (
    <View
      style={{
        padding: dimensions[4],
        gap: dimensions[6],
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          flex: 1,
          gap: dimensions[4],
        }}
      >
        <Pressable style={styles.moreOptionsButton} onPress={handleBookmark}>
          <BookmarkIcon
            color={colors._newColors.primary.yaleBlue}
            size={dimensions[8]}
            fillColor={
              meme?.isBookmarked
                ? colors._newColors.primary.yaleBlue
                : colors._newColors.common.transparent
            }
          />
          <StyledText variant="b2-m">Bookmark</StyledText>
        </Pressable>
        <Pressable
          style={styles.moreOptionsButton}
          onPress={() => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.MemeBottomSheet,
              eventName: 'Share',
              properties: {
                memeId: item?.id ?? -1,
              },
            });
            onPresShare();
            showMemeShareSheet({
              id: meme?.id ?? -1,
              shareUrl: meme?.shareUrl ?? '',
              type: meme?.type ?? 'image',
              screen: 'Feed Screen',
              flow: 'post',
              shareThumbnailUrl: meme?.shareThumbnailUrl ?? '',
            });
          }}
        >
          <ShareIcon
            color={colors._newColors.primary.yaleBlue}
            size={dimensions[8]}
          />
          <StyledText variant="b2-m">Share</StyledText>
        </Pressable>
      </View>

      <Divider />
      <Pressable
        style={{ flexDirection: 'row', gap: dimensions[2] }}
        onPress={handleMemeReason}
      >
        <InfoIcon color={colors._newColors.typography.vampireBlack} size={20} />
        <StyledText
          style={{ color: colors._newColors.typography.vampireBlack }}
          variant="b1-m"
        >
          Why am I seeing this meme?
        </StyledText>
      </Pressable>
      <Pressable
        style={{ flexDirection: 'row', gap: dimensions[2] }}
        onPress={handleReport}
      >
        <ReportIcon color={colors._newColors.semantics.cinnamonRed} size={20} />
        <StyledText
          style={{ color: colors._newColors.semantics.cinnamonRed }}
          variant="b1-m"
        >
          Report
        </StyledText>
      </Pressable>
    </View>
  );
};

export default MoreOptionsBottomSheet;
