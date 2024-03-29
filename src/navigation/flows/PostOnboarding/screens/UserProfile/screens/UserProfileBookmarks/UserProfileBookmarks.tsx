import { useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BackWithShaftIcon,
  BottomSheetProvider,
  OutlinedText,
  ScreenFrame,
  Show,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { Bookmark } from '@types';
import { useBookmarkQuery } from '@hooks';

import { MemeShareSheet } from '../../../Home/screens/MemeSwipe/components';
import { MemeShareSheetProvider } from '../../../Home/screens/MemeSwipe/providers';

import { BookmarkFallback, BookmarkMeme } from './components';
import { styles } from './styles';
import type { Props } from './types';

const UserProfileBookmarks = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();

  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const {
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    data,
    refetch,
    isFetching,
  } = useBookmarkQuery();
  const bookmarks = useMemo(() => {
    if (!data) return [];
    const uniqueIds = new Set();
    const items = data.pages.flatMap((page) => page.bookmarks);
    const filteredItems = items.filter((item) => {
      if (uniqueIds.has(item.postId)) return false;
      uniqueIds.add(item.postId);
      return true;
    });
    return filteredItems;
  }, [data]);

  // Function to handle loading more data on reaching the end of the list
  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const renderFooter = () => {
    if (!hasNextPage) return null;
    return (
      <View style={{ padding: 16 }}>
        {isFetchingNextPage ? (
          <ActivityIndicator color={colors.black} size="small" />
        ) : null}
      </View>
    );
  };

  const expandMeme = useCallback(
    (index: number) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Bookmark,
        eventName: 'Expand Post',
      });

      navigation.navigate('UserProfileBookmarksPreview', { index });
    },
    [navigation]
  );

  const renderItem = useCallback(
    ({ item, index }: { item: Bookmark; index: number }) => {
      return (
        <Pressable onPress={() => expandMeme(index)}>
          <BookmarkMeme
            contentBlurhash={item.contentBlurhash}
            index={index}
            mediaType={item.type}
            url={item.thumbnailUrl}
          />
        </Pressable>
      );
    },
    [expandMeme]
  );

  const navigateToHomeScreen = () =>
    navigation.navigate('Home', { screen: 'MemeSwipe' });

  return (
    <BottomSheetProvider>
      <MemeShareSheetProvider SheetComponent={MemeShareSheet}>
        <ScreenFrame screenName="Bookmarked Memes Screen">
          <View style={[styles.wrapper, wrapperStyles]}>
            <View style={styles.headerWrapper}>
              <TopNavIconButton
                size="md"
                icon={
                  <BackWithShaftIcon
                    color={colors.blueTypo}
                    size={dimensions[4.5]}
                  />
                }
                onPress={navigateToPreviousScreen}
              />
              <OutlinedText variant="h2-pro">Bookmarks</OutlinedText>
            </View>
            <Show
              when={bookmarks.length > 0}
              fallback={
                <View style={styles.fallbackWrapper}>
                  <BookmarkFallback
                    navigateToHomeScreen={navigateToHomeScreen}
                  />
                </View>
              }
            >
              <View style={styles.innerWrapper}>
                <FlatList
                  ListFooterComponent={renderFooter}
                  data={bookmarks}
                  keyExtractor={(_, index) => index.toString()}
                  numColumns={2}
                  renderItem={renderItem}
                  showsVerticalScrollIndicator={false}
                  refreshControl={
                    <RefreshControl
                      refreshing={isFetching || isFetchingNextPage}
                      onRefresh={refetch}
                    />
                  }
                  onEndReached={handleLoadMore}
                  onEndReachedThreshold={0.3}
                />
              </View>
            </Show>
          </View>
        </ScreenFrame>
      </MemeShareSheetProvider>
    </BottomSheetProvider>
  );
};

export default UserProfileBookmarks;
