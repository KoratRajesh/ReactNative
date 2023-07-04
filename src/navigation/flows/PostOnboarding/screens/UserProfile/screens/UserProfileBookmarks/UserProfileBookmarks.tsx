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
import type { Props } from './types';
import { FlatList } from 'react-native-gesture-handler';
import { Image } from 'expo-image';
import { useBookmarkQuery, useModalDisclosure } from '@hooks';
import { useState } from 'react';

const UserProfileBookmarks = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const { data } = useBookmarkQuery();
  const bookmarks = data?.pages.flatMap((page) => page.bookmarks) || [];
  const [currentUrl, setCurrentUrl] = useState('');

  const { isModalOpen, closeModal, openModal } = useModalDisclosure();

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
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
            data={bookmarks}
            numColumns={2}
            renderItem={({ item }) => {
              return (
                <Pressable
                  style={styles.mediaStyles}
                  onPress={() => {
                    openModal();
                    setCurrentUrl(item.contentUrl);
                  }}
                >
                  <Image
                    contentFit="cover"
                    source={item.contentUrl}
                    style={styles.imageStyle}
                  />
                </Pressable>
              );
            }}
          />
        </View>
      </View>
      <Modal transparent visible={isModalOpen} onRequestClose={closeModal}>
        <View style={styles.modalWrapper}>
          <Pressable style={styles.backgroundWrapper} onPress={closeModal}>
            <BlurView style={styles.background} />
          </Pressable>
          <View style={styles.carouselWrapper}>
            <Image
              contentFit="contain"
              source={currentUrl}
              style={styles.imageStyle}
            />
          </View>
        </View>
      </Modal>
    </ScreenFrame>
  );
};

export default UserProfileBookmarks;
