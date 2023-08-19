import * as Haptics from 'expo-haptics';

import {
  BookmarkIcon,
  Divider,
  InfoIcon,
  //   InfoIcon,
  ReportIcon,
  ShareIcon,
  StyledText,
} from '@components';

import { colors, dimensions } from '@foundation';
import {
  useBookmarkMemeMutation,
  useBookmarkQuery,
  useDeleteBookmarkMutation,
  useSwipeableContent,
} from '@hooks';
import { useQueryClient } from '@providers';
import { MemeSwipeableItem } from '@types';
import { QueryKeyGenerator } from '@utils';
import { Pressable, View } from 'react-native';
import { useMemeShareSheet } from '../../providers';
import styles from './styles';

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
  const { refetch: fetchBookmarks } = useBookmarkQuery();
  const { showSheet: showMemeShareSheet } = useMemeShareSheet();
  const saveBookmarkMutation = useBookmarkMemeMutation({
    onSuccess: () => fetchBookmarks(),
  });
  const deleteBookmarkMutation = useDeleteBookmarkMutation({});

  const handleBookmark = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (meme?.isBookmarked) {
      deleteBookmarkMutation.mutateAsync({ bookmarkId: meme.bookmarkId ?? -1 });
      client.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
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
      const { bookmarkId } = await saveBookmarkMutation.mutateAsync({
        postId: meme?.id ?? -1,
      });
      client.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        (oldData: any) => {
          const newData = oldData.list.filter(
            (item: MemeSwipeableItem) => item.id === meme?.id
          )[0] as MemeSwipeableItem;
          const old = oldData.list.filter(
            (item: MemeSwipeableItem) => item.id !== meme?.id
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
            color={'#1576B8'}
            fillColor={meme?.isBookmarked ? '#1576B8' : colors.transparent}
            size={dimensions[8]}
          />
          <StyledText variant="b2-m">Bookmark</StyledText>
        </Pressable>
        <Pressable
          style={styles.moreOptionsButton}
          onPress={() => {
            onPresShare();
            showMemeShareSheet({
              id: meme?.id ?? -1,
              shareUrl: meme?.shareUrl ?? '',
              type: meme?.type ?? 'image',
            });
          }}
        >
          <ShareIcon color={'#1576B8'} size={dimensions[8]} />
          <StyledText variant="b2-m">Share</StyledText>
        </Pressable>
      </View>

      <Divider />
      <Pressable
        style={{ flexDirection: 'row', gap: dimensions[2] }}
        onPress={onPressMemeReason}
      >
        <InfoIcon color={colors.vampireBlack} size={20} />
        <StyledText style={{ color: colors.vampireBlack }} variant="b1-m">
          Why are you seeing this meme?
        </StyledText>
      </Pressable>
      <Pressable
        style={{ flexDirection: 'row', gap: dimensions[2] }}
        onPress={onPressReport}
      >
        <ReportIcon color={colors.cinnabarRed} size={20} />
        <StyledText style={{ color: colors.cinnabarRed }} variant="b1-m">
          Report
        </StyledText>
      </Pressable>
    </View>
  );
};

export default MoreOptionsBottomSheet;
