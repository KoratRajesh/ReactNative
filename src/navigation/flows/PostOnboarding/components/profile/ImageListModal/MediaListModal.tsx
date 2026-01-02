/**
 * Represents a horizontally scrollable carousel component with bullet pagination.
 * Supports the display of both videos and images.
 * A mandatory requirement is that each content item must include a BlurHash representation
 * for efficient placeholder rendering.
 * In case blurhash is not available and the media is an image, you can use ImageListModal instead.
 */

import { StyledText } from '@components';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';

import { colors } from '@foundation';

import ModalWrapper from '@components/oasis/ModalWrapper';
import { DesignSystem } from '@utils';
import { ModalItem, Pagination } from './components';
import styles from './styles';
import type { Props } from './types';

const bg_white = 'rgba(255, 255, 255, 0.8)';

const designSystem = new DesignSystem();
const screenWidth = designSystem.screenWidth;
const MediaListModal = ({
  imageList,
  isVisible,
  visibleTileIndex = 0,
  onClose,
  type,
  changeIndex,
  title,
  onIndexChange,
}: Props) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const listRef = useRef<FlatList>(null);

  const onScroll = useCallback(
    (e) => {
      const index = Math.ceil(e.nativeEvent.contentOffset.x / screenWidth);
      setCurrentIndex(index);
      if (currentIndex !== index) onIndexChange(index);
    },
    [currentIndex, onIndexChange]
  );

  const onScrollFail = useCallback((info) => {
    const wait = new Promise((resolve) => setTimeout(resolve, 500));
    wait.then(() => {
      listRef.current?.scrollToIndex({
        index: info.index,
        animated: true,
      });
    });
  }, []);

  const renderItem = useCallback(
    ({ item, index }) => {
      return (
        <ModalItem
          isPlayingVideo={index === currentIndex}
          item={item}
          type={type as string}
        />
      );
    },
    [currentIndex, type]
  );

  useEffect(() => {
    setCurrentIndex(visibleTileIndex);
    listRef.current?.scrollToIndex({
      index: visibleTileIndex,
      animated: false,
    });
  }, [visibleTileIndex, changeIndex]);

  return (
    <ModalWrapper
      transparent
      animationType="fade"
      visible={isVisible}
      onRequestClose={onClose}
    >
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose}>
          <View style={styles.background} />
        </Pressable>
        <StyledText style={{ textAlign: 'center', color: colors.common.white }}>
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
              renderItem={renderItem}
              scrollEventThrottle={16}
              showsHorizontalScrollIndicator={false}
              onScroll={onScroll}
              onScrollToIndexFailed={onScrollFail}
            />
            <View style={styles.paginationContainer}>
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
    </ModalWrapper>
  );
};

export default MediaListModal;
