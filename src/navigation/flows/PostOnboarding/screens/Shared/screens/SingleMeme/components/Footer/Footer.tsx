import {
  BookmarkIcon,
  DeleteIcon,
  ShareIcon,
  Show,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useBookmarkMemeMutation,
  useBookmarkQuery,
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

const Footer = ({ meme, deleteMeme }: Props) => {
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
  const { refetch: fetchBookmarks } = useBookmarkQuery();
  const { canGoBack, goBack } = useNavigation<NavigationProp>();

  const navigateToPrevScreen = () => {
    if (canGoBack()) {
      goBack();
    }
  };
  const saveBookmarkMutation = useBookmarkMemeMutation({
    onSuccess: () => fetchBookmarks(),
  });
  const deleteBookmarkMutation = useDeleteBookmarkMutation({});

  const client = useQueryClient();

  const onPressBookmark = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (isFromFeed) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.FeedScreen,
        eventName: 'Expanded screen, bookmark button',
        properties: {
          memeId: meme.id,
        },
      });
      if (isBookmarked) {
        deleteBookmarkMutation.mutateAsync({
          bookmarkId: feedMeme?.bookmarkId ?? -1,
        });
        navigateToPrevScreen();
        client.setQueryData(
          QueryKeyGenerator.SwipeableMemes(),
          (oldData: any) => {
            const newData = oldData.list.filter(
              (item: any) => item.id === id
            )[0];
            const old = oldData.list.filter((item: any) => item.id !== id);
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
          postId: id ?? -1,
        });
        client.setQueryData(
          QueryKeyGenerator.SwipeableMemes(),
          (oldData: any) => {
            const newData = oldData.list.filter(
              (item: any) => item.id === id
            )[0];
            const old = oldData.list.filter((item: any) => item.id !== id);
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
    } else {
      if (isBookmarked) {
        deleteBookmarkMutation.mutateAsync({
          bookmarkId: meme?.bookmarkId ?? -1,
        });
        navigateToPrevScreen();
      } else {
        await saveBookmarkMutation.mutateAsync({
          postId: id ?? -1,
        });
      }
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
      });
    }
  };

  const onDeletePress = () => {
    if (meme.id) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.UGCExpanded,
        eventName: 'Delete Button',
        properties: { ugcMemeId: meme.id },
      }).then(() => deleteMeme());
    }
  };

  return (
    <View style={styles.footer}>
      <Pressable style={styles.footerButton} onPress={onSharePress}>
        <ShareIcon color={colors.white} size={dimensions[6]} />
        <StyledText style={styles.footerText} variant="h4">
          Share
        </StyledText>
      </Pressable>
      <View style={styles.pipe} />
      <Show
        when={bookmark || (isFromFeed ?? false)}
        fallback={
          <Pressable style={styles.footerButton} onPress={onDeletePress}>
            <DeleteIcon
              color={colors.white}
              fillColor={colors.transparent}
              size={dimensions[6]}
            />
            <StyledText style={styles.footerText} variant="h4">
              Delete
            </StyledText>
          </Pressable>
        }
      >
        <Pressable
          style={styles.footerButton}
          onPress={() => {
            onPressBookmark();
          }}
        >
          <BookmarkIcon
            color={colors.white}
            fillColor={isBookmarked ? colors.white : colors.transparent}
            size={dimensions[6]}
          />
          <StyledText style={styles.footerText} variant="h4">
            Bookmark
          </StyledText>
        </Pressable>
      </Show>
    </View>
  );
};

export default Footer;
