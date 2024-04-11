/**
 * Represents a horizontally scrollable carousel component with bullet pagination.
 * Supports the display of both videos and images.
 * A mandatory requirement is that each content item must include a BlurHash representation
 * for efficient placeholder rendering.
 * In case blurhash is not available and the media is an image, you can use ImageListModal instead.
 */

import { useEffect, useRef, useState } from 'react';
import { Dimensions, Modal, Pressable, View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { StyledText } from '@components';

import { colors } from '@foundation';

import type { Props } from './types';
import styles from './styles';
import { ModalItem, Pagination } from './components';

const bg_white = 'rgba(255, 255, 255, 0.8)';

const MediaListModal = ({
  imageList,
  isVisible,
  visibleTileIndex = 0,
  onClose,
  type,
  changeIndex,
  title,
}: Props) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const screenWidth = Dimensions.get('screen').width;
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    setCurrentIndex(visibleTileIndex);
    listRef.current?.scrollToIndex({
      index: visibleTileIndex,
      animated: false,
    });
  }, [visibleTileIndex, changeIndex]);

  return (
    <Modal
      transparent
      animationType="fade"
      visible={isVisible}
      onRequestClose={onClose}
    >
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose}>
          <View style={styles.background} />
        </Pressable>
        <StyledText style={{ textAlign: 'center', color: colors.white }}>
          {title}
        </StyledText>
        <View style={styles.carouselWrapper}>
          <View style={{ flex: 1 }}>
            <FlatList
              ref={listRef}
              disableIntervalMomentum
              horizontal
              pagingEnabled
              data={imageList}
              scrollEventThrottle={16}
              showsHorizontalScrollIndicator={false}
              renderItem={({ item, index }) => (
                <ModalItem
                  isPlayingVideo={index === currentIndex}
                  item={item}
                  type={type as string}
                />
              )}
              onScroll={(e) => {
                const index = Math.ceil(
                  e.nativeEvent.contentOffset.x / screenWidth
                );
                setCurrentIndex(index);
              }}
              onScrollToIndexFailed={(info) => {
                const wait = new Promise((resolve) => setTimeout(resolve, 500));
                wait.then(() => {
                  listRef.current?.scrollToIndex({
                    index: info.index,
                    animated: true,
                  });
                });
              }}
            />
            <View
              style={{
                flexDirection: 'row',
                marginTop: 24,
                alignSelf: 'center',
                gap: 8,
              }}
            >
              {Array.from({ length: imageList.length }, (_, k) => k).map(
                (num, i) => (
                  <Pagination
                    key={num}
                    backgroundColor={bg_white}
                    currentIndex={currentIndex}
                    index={i}
                  />
                )
              )}
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default MediaListModal;
