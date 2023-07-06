import { ActivityIndicator, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BackWithShaftIcon,
  BottomSheetProvider,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';

import { styles } from './styles';
import type { Bookmark, Props } from './types';
import { FlatList } from 'react-native-gesture-handler';
import { Image } from 'expo-image';
import { useBookmarkQuery, useModalDisclosure } from '@hooks';
import { useState } from 'react';
import { BookmarkFallback, MemeModal } from './components';
import { MemeShareSheet } from '../../../Home/screens/MemeSwipe/components';
import { MemeShareSheetProvider } from '../../../Home/screens/MemeSwipe/providers';
import { AnalyticsManager, EventEnum } from '@managers';

const UserProfileBookmarks = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const [currentBookmark, setCurrentBookmark] = useState<Bookmark>();
  const { closeModal, isModalOpen, openModal } = useModalDisclosure();
  const [offset, setOffset] = useState(0);
  const { data } = useBookmarkQuery({ offset });
  const totalItems = data?.length;

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const expandMeme = (item: Bookmark) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Bookmark,
      eventName: 'Expand Post',
    });
    openModal();
    setCurrentBookmark(item);
  };

  const navigateToHomeScreen = () =>
    navigation.navigate('Home', { screen: 'MemeSwipe' });

  return (
    <BottomSheetProvider>
      <MemeShareSheetProvider SheetComponent={MemeShareSheet}>
        <ScreenFrame>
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
              <StyledText variant="h2">Bookmarks</StyledText>
            </View>
            <View style={styles.innerWrapper}>
              <Show
                when={!!totalItems}
                fallback={
                  <BookmarkFallback
                    navigateToHomeScreen={navigateToHomeScreen}
                  />
                }
              >
                <Show
                  when={!!data}
                  fallback={
                    <View style={styles.loadingStyles}>
                      <ActivityIndicator size={'large'} />
                    </View>
                  }
                >
                  <FlatList
                    data={data}
                    numColumns={2}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item }) => {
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
                          <Image
                            contentFit="fill"
                            source={item.contentUrl}
                            style={styles.imageStyle}
                          />
                        </Pressable>
                      );
                    }}
                    onEndReached={() => setOffset((prev) => prev + 1)}
                    onEndReachedThreshold={0.9}
                  />
                </Show>
              </Show>
            </View>
          </View>
          <MemeModal
            closeModal={closeModal}
            currentBookmark={currentBookmark!}
            isModalOpen={isModalOpen}
          />
        </ScreenFrame>
      </MemeShareSheetProvider>
    </BottomSheetProvider>
  );
};

export default UserProfileBookmarks;
