import { Pressable, View } from 'react-native';

import * as Haptics from 'expo-haptics';
import { BookmarkIcon, Divider, ShareIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';

import styles from './styles';
import { Props } from './types';
import { useMemeShareSheet } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/providers';
import { useBookmarkMemeMutation, useDeleteBookmarkMutation } from '@hooks';
import { useCallback, useState } from 'react';
import { logMessage } from 'react-native-embrace';

const Footer = ({ meme, bookmarkIds, setBookmarkIds }: Props) => {
  const [bookmarkId, setBookmarkId] = useState(meme?.bookmarkId ?? -1);

  const { showSheet } = useMemeShareSheet();

  const { mutateAsync } = useBookmarkMemeMutation({});
  const deleteBookmarkMutation = useDeleteBookmarkMutation({});

  const onSharePress = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMemeExpanded,
      eventName: 'Share Button',
      properties: { memeId: meme.bookmarkId },
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    showSheet({
      id: meme.bookmarkId,
      shareUrl: meme.shareUrl,
      type: meme.type,
      screen: 'bookmark',
      flow: 'post',
    });
  };
  const onPressBookmark = useCallback(async () => {
    if (!meme.postId) {
      logMessage('Invalid post for bookmark', 'warning', { ...meme }, true);
    }
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      const postId = meme.postId;

      if (bookmarkId < 0) {
        const { bookmarkId } = await mutateAsync({
          postId,
        });
        setBookmarkId(bookmarkId);
        setBookmarkIds((prev) => {
          const newSet = new Set(prev);
          newSet.add(bookmarkId);
          return newSet;
        });
      } else {
        await deleteBookmarkMutation.mutateAsync({ bookmarkId });
        setBookmarkId(-1);
        setBookmarkIds((prev) => {
          const newSet = new Set(prev);
          newSet.delete(bookmarkId);
          return newSet;
        });
      }
    } catch (error) {
      // Handle the error as needed
      console.error('Error in onBookmarkPress:', error);
    }
  }, [bookmarkId, deleteBookmarkMutation, meme, mutateAsync, setBookmarkIds]);

  return (
    <View style={styles.footerWrapper}>
      <Divider color={colors.onyx} />
      <View style={styles.footerButtonWrapper}>
        <Pressable style={styles.footerButton} onPress={onSharePress}>
          <ShareIcon color={colors.white} size={dimensions[6]} />
          <StyledText style={{ color: colors.white }}>Share</StyledText>
        </Pressable>
        <View style={styles.footerDivider} />
        <Pressable style={styles.footerButton} onPress={onPressBookmark}>
          <BookmarkIcon
            color={colors.white}
            size={dimensions[6]}
            fillColor={
              bookmarkIds.has(meme.bookmarkId)
                ? colors.transparent
                : colors.steelBlue
            }
          />
          <StyledText style={{ color: colors.white }}>Bookmark</StyledText>
        </Pressable>
      </View>
    </View>
  );
};

export default Footer;
