import {
  ActivityIndicator,
  Dimensions,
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

import { styles } from './styles';
import type { Bookmark, Props } from './types';
import { FlatList } from 'react-native-gesture-handler';
import FastImage from 'react-native-fast-image';
import { useBookmarkQuery, useRefreshByUser } from '@hooks';
import { BookmarkFallback } from './components';
import { MemeShareSheet } from '../../../Home/screens/MemeSwipe/components';
import { MemeShareSheetProvider } from '../../../Home/screens/MemeSwipe/providers';
import { AnalyticsManager, EventEnum } from '@managers';

const UserProfileBookmarks = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();

  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const {
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    refetch,
    bookmarks: data,
  } = useBookmarkQuery();
  const { isRefetchingByUser, refetchByUser } = useRefreshByUser(refetch);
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

  const expandMeme = (item: Bookmark) => {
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
  };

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
            <View style={styles.innerWrapper}>
              <Show
                when={data.length > 0 || isFetchingNextPage}
                fallback={
                  <BookmarkFallback
                    navigateToHomeScreen={navigateToHomeScreen}
                  />
                }
              >
                <Show
                  when={!!data && !isFetching}
                  fallback={
                    <View style={styles.loadingStyles}>
                      <ActivityIndicator size={'large'} />
                    </View>
                  }
                >
                  <FlatList
                    ListFooterComponent={renderFooter}
                    data={data}
                    numColumns={2}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                      <RefreshControl
                        refreshing={isRefetchingByUser}
                        onRefresh={refetchByUser}
                      />
                    }
                    renderItem={({ item }) => {
                      let displayUrl = '';
                      if (item.type === 'video') {
                        const lastIndex = item.contentUrl.lastIndexOf('.');
                        const substring = item.contentUrl.substring(
                          0,
                          lastIndex
                        );
                        displayUrl = substring + '.png';
                      } else {
                        displayUrl = item.contentUrl;
                      }
                      if (item.postId == 0) {
                        return (
                          <View
                            style={[
                              styles.mediaStyles,
                              { backgroundColor: colors.transparent },
                            ]}
                          />
                        );
                      }
                      return (
                        <Pressable
                          style={styles.mediaStyles}
                          onPress={() => expandMeme(item)}
                        >
                          <FastImage
                            resizeMode="contain"
                            source={{ uri: displayUrl }}
                            style={styles.imageStyle}
                          />
                          <Show when={item.type === 'video'}>
                            <FastImage
                              source={require('@images/invite-flow/play-large.webp')}
                              style={{
                                position: 'absolute',
                                alignSelf: 'center',
                                height: 24,
                                width: 24,
                                top:
                                  (Dimensions.get('screen').width - 16) / 4 -
                                  12,
                              }}
                            />
                          </Show>
                        </Pressable>
                      );
                    }}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.3}
                  />
                </Show>
              </Show>
            </View>
          </View>
        </ScreenFrame>
      </MemeShareSheetProvider>
    </BottomSheetProvider>
  );
};

export default UserProfileBookmarks;
