import { useRef, useState, useEffect, useMemo } from 'react';
import {
  Dimensions,
  Modal,
  Pressable,
  View,
  Image,
  StyleSheet,
  FlatList,
} from 'react-native';
import { Show, StyledText } from '@components';
import { Blurhash } from 'react-native-blurhash';
import FastImage from '@d11/react-native-fast-image';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

const SCREEN_WIDTH = Dimensions.get('screen').width;

const carouselWidth = SCREEN_WIDTH;

const ImageListModal = ({
  imageList,
  isVisible,
  onClose,
  title,
  type,
  visibleTileIndex = 0,
}: Omit<Props, 'changeIndex'>) => {
  const [currentIndex, setCurrentIndex] = useState(visibleTileIndex);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    if (isVisible) {
      setCurrentIndex(visibleTileIndex);
    }
  }, [isVisible, visibleTileIndex]);

  return (
    <Modal
      statusBarTranslucent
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
          <FlatList
            ref={flatListRef}
            horizontal
            pagingEnabled
            data={imageList}
            initialScrollIndex={visibleTileIndex}
            keyExtractor={(item) => item.uri}
            showsHorizontalScrollIndicator={false}
            getItemLayout={(_, index) => ({
              length: carouselWidth,
              offset: carouselWidth * index,
              index,
            })}
            renderItem={({ item }) => {
              const hasCaption = !!item.caption && item.caption.length > 0;
              return (
                <RenderItem
                  hasCaption={hasCaption}
                  item={item}
                  type={type as string}
                />
              );
            }}
            onMomentumScrollEnd={(event) => {
              const index = Math.round(
                event.nativeEvent.contentOffset.x / carouselWidth
              );
              setCurrentIndex(index);
            }}
          />
          <View style={styles.paginationContainer}>
            {imageList.map((item, index) => (
              <View
                key={item.uri}
                style={{
                  height: 6,
                  width: 6,
                  borderRadius: 3,
                  backgroundColor:
                    currentIndex === index
                      ? colors.common.white
                      : colors.common.white + '66',
                }}
              />
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ImageListModal;

const RenderItem = ({
  item,
  type,
  flowVariant,
  hasCaption,
}: {
  item: { uri: string; contentBlurhash?: string; caption?: string };
  type: string;
  flowVariant?: 'blue' | 'green';
  hasCaption: boolean;
}) => {
  const hasBlurhash = !!item.contentBlurhash;
  const imageSource = useMemo(() => ({ uri: item.uri || '' }), [item.uri]);

  return (
    <View style={styles.tileWrapper}>
      <Show when={hasCaption}>
        <View
          style={[
            styles.captionView,
            {
              borderWidth: flowVariant === 'green' ? 1.2 : 0,
            },
          ]}
        >
          <StyledText style={styles.captionText}>{item.caption}</StyledText>
        </View>
      </Show>
      <View style={{ flex: 1, marginTop: hasCaption ? -28 : 0 }}>
        <Pressable
          style={{
            flex: 1,
            overflow: 'hidden',
            borderRadius: 16,
          }}
        >
          <Show
            when={!hasBlurhash}
            fallback={
              <Blurhash
                blurhash={item.contentBlurhash as string}
                style={StyleSheet.absoluteFillObject}
              />
            }
          >
            <Show when={type !== 'image/gif'}>
              <Image
                blurRadius={75}
                resizeMode="cover"
                source={imageSource}
                style={styles.tileCover}
              />
            </Show>
          </Show>
          <FastImage
            resizeMode="contain"
            source={imageSource}
            style={styles.tileImage}
          />
        </Pressable>
      </View>
    </View>
  );
};
