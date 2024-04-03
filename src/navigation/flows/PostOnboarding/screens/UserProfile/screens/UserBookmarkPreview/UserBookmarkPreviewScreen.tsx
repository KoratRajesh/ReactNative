import { useCallback, useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { colors, dimensions } from '@foundation';
import {
  useBookmarkQuery,
  useBookmarkHelper,
  useBookmarkMemeMutation,
  useDeleteBookmarkMutation,
} from '@hooks';

import { Props } from './types';
import styles from './styles';
import { Footer, Header } from './components';
import { MemePreviewList } from '../../../UGC/components';
import {
  MemeShareSheetProvider,
  useMemeShareSheet,
} from '../../../Home/screens/MemeSwipe/providers';
import { MemeShareSheet } from '../../../Home/screens/MemeSwipe/components';
import { AnalyticsManager, EventEnum } from '@managers';
import { logMessage } from '@embrace-io/react-native';

const MyMemesPreview = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();

  const [currentIndex, setCurrentIndex] = useState(route.params.index);
  // map of postId to bookmarkId
  const [bookmarkIds, setBookmarkIds] = useState<Map<number, number>>(
    new Map()
  );
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const { updateMemesData } = useBookmarkHelper();

  const saveBookmarkMutation = useBookmarkMemeMutation({});
  const deleteBookmarkMutation = useDeleteBookmarkMutation({});

  const { showSheet } = useMemeShareSheet();

  const {
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    data: memesData,
  } = useBookmarkQuery();
  const memes = useMemo(() => {
    if (!memesData) return [];
    return memesData.pages.flatMap((page) => page.bookmarks);
  }, [memesData]);
  const memesList = useMemo(() => {
    if (!memes) return [];
    return memes.map((meme) => ({
      mediaType: meme.type,
      contentBlurhash: meme.contentBlurhash,
      hasAudio: meme.hasAudio,
      url: meme.contentUrl,
    }));
  }, [memes]);

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const updateGlobalCache = useCallback(() => {
    const unBookmarkedItems = Array.from(bookmarkIds.values());
    if (unBookmarkedItems.length > 0) {
      updateMemesData(unBookmarkedItems);
    }
  }, [bookmarkIds, updateMemesData]);

  // Function to handle loading more data on reaching the end of the list
  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const index = route.params.index;

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', updateGlobalCache);
    return () => {
      listener();
    };
  }, [navigation, updateGlobalCache]);

  const onPressBookmark = useCallback(async () => {
    const memeBookmarkId = memes[currentIndex]['bookmarkId'];
    const memePostId = memes[currentIndex]['postId'];
    console.log('onPressBookmark', { memeBookmarkId, bookmarkIds, memePostId });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const isUnbookmarked = bookmarkIds.has(memePostId);
    if (!memePostId) {
      logMessage('Invalid post for bookmark', 'warning', {
        ...memes[currentIndex],
      });
      return;
    }
    try {
      if (isUnbookmarked) {
        await saveBookmarkMutation.mutateAsync({
          postId: memePostId,
        });
        setBookmarkIds((prev) => {
          const newMap = new Map(prev);
          newMap.delete(memePostId);
          return newMap;
        });
      } else {
        await deleteBookmarkMutation.mutateAsync({
          bookmarkId: memeBookmarkId,
        });
        setBookmarkIds((prev) => {
          const newMap = new Map(prev);
          newMap.set(memePostId, memeBookmarkId);
          return newMap;
        });
      }
    } catch (error) {
      console.log('Error in onPressBookmark:', error);
    }
    console.log('isBookmarked', isUnbookmarked);
  }, [
    bookmarkIds,
    currentIndex,
    deleteBookmarkMutation,
    memes,
    saveBookmarkMutation,
  ]);

  const onSharePress = () => {
    const memeId = memes[currentIndex]['postId'];
    const meme = memes[currentIndex];

    AnalyticsManager.logEvent({
      eventType: EventEnum.Bookmark,
      eventName: 'Share Button',
      properties: { memeId },
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    showSheet({
      id: meme.bookmarkId,
      shareUrl: meme.shareUrl,
      type: meme.type,
      screen: 'bookmark',
      flow: 'post',
      shareThumbnailUrl: meme.thumbnailUrl,
    });
  };

  return (
    <MemeShareSheetProvider SheetComponent={MemeShareSheet}>
      <View style={styles.wrapper}>
        <View style={wrapperStyles}>
          <Header navigateToPreviousScreen={navigateToPrevScreen} />
        </View>
        <View style={styles.innerWrapper}>
          <MemePreviewList
            currentIndex={currentIndex}
            handleLoadMore={handleLoadMore}
            initialIndex={index}
            memes={memesList}
            setCurrentIndex={setCurrentIndex}
          />
        </View>
        <Footer
          bookmarkFillColor={
            bookmarkIds.has(memes[currentIndex]['postId'])
              ? colors.transparent
              : colors.steelBlue
          }
          onBookmarkPress={onPressBookmark}
          onSharePress={onSharePress}
        />
      </View>
    </MemeShareSheetProvider>
  );
};

const MemesPreviewWithProvider = (props: Props) => {
  return (
    <MemeShareSheetProvider SheetComponent={MemeShareSheet}>
      <MyMemesPreview {...props} />
    </MemeShareSheetProvider>
  );
};

export default MemesPreviewWithProvider;
