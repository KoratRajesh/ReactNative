import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BackWithShaftIcon,
  BlurView,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';

import { styles } from './styles';
import type { Bookmark, Props } from './types';
import { FlatList, RefreshControl } from 'react-native-gesture-handler';
import { Image } from 'expo-image';
import { useBookmarkQuery, useModalDisclosure } from '@hooks';
import { useState } from 'react';
import { MemeCard } from './components';

const UserProfileBookmarks = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const [currentBookmark, setCurrentBookmark] = useState<Bookmark>();
  const { isModalOpen, closeModal, openModal } = useModalDisclosure();
  const [offset, setOffset] = useState(0);
  const { data, isFetching, refetch } = useBookmarkQuery({ offset });

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const removeBookmark = () => {
    closeModal();
  };

  return (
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
          <FlatList
            contentContainerStyle={{ height: '100%' }}
            data={data?.bookmarks}
            numColumns={2}
            refreshControl={
              <RefreshControl refreshing={isFetching} onRefresh={refetch} />
            }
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
                  onPress={() => {
                    openModal();
                    setCurrentBookmark(item);
                  }}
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
        </View>
      </View>
      <Modal transparent visible={isModalOpen} onRequestClose={closeModal}>
        <View style={styles.modalWrapper}>
          <Pressable style={styles.backgroundWrapper} onPress={closeModal}>
            <BlurView style={styles.background} />
          </Pressable>
          <View style={styles.carouselWrapper}>
            <MemeCard
              data={currentBookmark!}
              removeBookmark={removeBookmark}
              onSharePress={() => console.log('hey there')}
            />
          </View>
        </View>
      </Modal>
    </ScreenFrame>
  );
};

export default UserProfileBookmarks;
