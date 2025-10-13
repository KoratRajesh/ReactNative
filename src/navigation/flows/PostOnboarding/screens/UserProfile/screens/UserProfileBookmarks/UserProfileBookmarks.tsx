import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  StyleSheet,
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

import { styles } from './styles';
import type { Bookmark, Props } from './types';
import FastImage from '@d11/react-native-fast-image';
import { useBookmarkQuery } from '@hooks';
import { BookmarkFallback } from './components';
import { MemeShareSheet } from '../../../Home/screens/MemeSwipe/components';
import { MemeShareSheetProvider } from '../../../Home/screens/MemeSwipe/providers';
import { AnalyticsManager, EventEnum } from '@managers';
import { useCallback, useMemo } from 'react';
import { FlatList } from 'react-native';
import { Blurhash } from 'react-native-blurhash';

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
          <ActivityIndicator color={colors.common.black} size="small" />
        ) : null}
      </View>
    );
  };

  const expandMeme = useCallback(
    (item: Bookmark) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Bookmark,
        eventName: 'Expand Post',
      });
      const meme = {
        id: item.postId,
        shareUrl: item.shareUrl,
        url: item.contentUrl,
        type: item.type,
        bookmarkId: item.bookmarkId,
        bookmark: true,
        screen: 'BookmarksScreen',
      };
      navigation.navigate('Shared', { screen: 'SingleMeme', params: { meme } });
    },
    [navigation]
  );

  const renderItem = useCallback(
    ({ item }: { item: Bookmark }) => {
      const displayUrl = item.thumbnailUrl ?? item.contentUrl;
      if (item.postId == 0) {
        return (
          <View
            style={[
              styles.mediaStyles,
              { backgroundColor: colors.common.transparent },
            ]}
          />
        );
      }
      return (
        <Pressable style={styles.mediaStyles} onPress={() => expandMeme(item)}>
          <Blurhash
            blurhash={item.contentBlurhash ?? ''}
            style={[styles.imageStyle, StyleSheet.absoluteFillObject]}
          />
          <FastImage
            resizeMode="contain"
            source={{ uri: displayUrl }}
            style={styles.imageStyle}
          />
          <Show when={item.type === 'video'}>
            <FastImage
              source={require('@images/invite-flow/play-large.webp')}
              style={styles.playButton}
            />
          </Show>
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
                icon={<BackWithShaftIcon size={dimensions[5]} />}
                size="md"
                hitSlop={{
                  top: dimensions[2],
                  bottom: dimensions[2],
                  left: dimensions[2],
                  right: dimensions[2],
                }}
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
              <View style={styles.sideBySideWrapper}>
                <FlatList
                  ListFooterComponent={renderFooter}
                  data={bookmarks}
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
