import { BookmarkIcon, ShareIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import {
  useBookmarkMemeMutation,
  useDeleteBookmarkMutation,
  useSwipeableContent,
} from '@hooks';
import * as Haptics from 'expo-haptics';
import { useMemeShareSheet } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/providers';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { View, Pressable } from 'react-native';
import { styles } from './styles';
import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../types';
import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';
import { PostMetrics } from '@hooks/memeData/usePostMetricsQuery';

const Footer = ({ meme }: Props) => {
  const { showSheet } = useMemeShareSheet();
  const { id, shareUrl, type, bookmark, isFromFeed, screen } = meme;

  const { data: feedMeme } = useSwipeableContent({
    select: (queryData) => {
      const list = queryData.list.filter((item) => item.id === id);
      if (list.length > 0) {
        return list[0];
      } else {
        return undefined;
      }
    },
    notifyOnChangeProps: ['data'],
  });

  const isBookmarked = bookmark || (feedMeme?.isBookmarked ?? false);

  const { canGoBack, goBack } = useNavigation<NavigationProp>();

  const navigateToPrevScreen = () => {
    if (canGoBack()) {
      goBack();
    }
  };
  const saveBookmarkMutation = useBookmarkMemeMutation({});
  const deleteBookmarkMutation = useDeleteBookmarkMutation({});

  const client = useQueryClient();

  // ──> cache update
  const updateBookmarkInFeed = (
    newBookmarkId: number,
    newIsBookmarked: boolean
  ) => {
    if (!id) return;
    client.setQueryData(
      QueryKeyGenerator.SwipeableMemes(),
      (oldData: SwipeableContentQueryData | undefined) => {
        if (!oldData || !oldData.list) return oldData;
        const updatedList = oldData.list.map((item) => {
          if (item.id === id) {
            return {
              ...item,
              bookmarkId: newBookmarkId,
              isBookmarked: newIsBookmarked,
            };
          }
          return item;
        });
        return { ...oldData, list: updatedList };
      }
    );
  };

  const updatePostMetricsBookmarkCount = (delta: 1 | -1) => {
    if (!id) return;
    client.setQueryData(
      QueryKeyGenerator.PostMetrics(id),
      (oldData: PostMetrics | undefined) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          bookmarkCount: Math.max(0, (oldData.bookmarkCount ?? 0) + delta),
        };
      }
    );
  };

  const onPressBookmark = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (isFromFeed) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.FeedScreen,
        eventName: 'Expanded screen, bookmark button',
        properties: { memeId: meme.id },
      });
    }
    if (isBookmarked) {
      const bookmarkIdToDelete = isFromFeed
        ? feedMeme?.bookmarkId ?? -1
        : meme?.bookmarkId ?? -1;

      deleteBookmarkMutation.mutateAsync({ bookmarkId: bookmarkIdToDelete });
      navigateToPrevScreen();
      updateBookmarkInFeed(-1, false);
      updatePostMetricsBookmarkCount(-1);
    } else {
      const { bookmarkId } = await saveBookmarkMutation.mutateAsync({
        postId: id ?? -1,
      });
      updateBookmarkInFeed(bookmarkId, true);
      updatePostMetricsBookmarkCount(1);
    }
  };

  const onSharePress = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SingleMemeScreen,
      eventName: 'Share Button',
      properties: { memeId: meme.id, screen },
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (meme.id) {
      showSheet({
        id: id,
        shareUrl: shareUrl,
        type,
        screen,
        flow: 'post',
        shareThumbnailUrl: meme?.shareThumbnailUrl ?? shareUrl, // will be corrected in the next build where all bookmark changes are done
      });
    }
  };

  return (
    <View style={styles.footer}>
      <Pressable style={styles.footerButton} onPress={onSharePress}>
        <ShareIcon color={colors.common.white} size={dimensions[6]} />
        <StyledText style={styles.footerText} variant="h4">
          Share
        </StyledText>
      </Pressable>
      <View style={styles.pipe} />
      <Pressable
        style={styles.footerButton}
        onPress={() => {
          onPressBookmark();
        }}
      >
        <BookmarkIcon
          color={colors.common.white}
          size={dimensions[6]}
          fillColor={
            isBookmarked ? colors.common.white : colors.common.transparent
          }
        />
        <StyledText style={styles.footerText} variant="h4">
          Bookmark
        </StyledText>
      </Pressable>
    </View>
  );
};

export default Footer;
