import { useCallback, useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dimensions } from '@foundation';
import { useBookmarkQuery, useBookmarkHelper } from '@hooks';

import { Props } from './types';
import styles from './styles';
import { Footer, Header } from './components';
import { MemePreviewList } from '../../../UGC/components';
import { MemeShareSheetProvider } from '../../../Home/screens/MemeSwipe/providers';
import { MemeShareSheet } from '../../../Home/screens/MemeSwipe/components';

const MyMemesPreview = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(route.params.index);
  const [bookmarkIds, setBookmarkIds] = useState<Set<number>>(new Set());
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const { updateMemesData } = useBookmarkHelper();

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
    const idsInGlobalCache = memes.map((meme) => meme.bookmarkId);
    const unBookmarkedItems = idsInGlobalCache.filter((item) =>
      bookmarkIds.has(item)
    );
    if (unBookmarkedItems.length > 0) {
      updateMemesData(unBookmarkedItems);
    }
  }, [bookmarkIds, memes, updateMemesData]);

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
          bookmarkIds={bookmarkIds}
          meme={memes[currentIndex]}
          setBookmarkIds={setBookmarkIds}
        />
      </View>
    </MemeShareSheetProvider>
  );
};

export default MyMemesPreview;
