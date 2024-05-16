/**
 * A modal component that displays a list of images in a horizontal carousel along with bullets.
 * This component should be used only for images and not videos.
 * In case of videos, use the MediaListModal which is a similar component but supports videos as well.
 */
import {
  Dimensions,
  Modal,
  Pressable,
  View,
  Image,
  StyleSheet,
} from 'react-native';
import { BlurView, PageCarousel, Show, StyledText } from '@components';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';
import { useState } from 'react';
import { Blurhash } from 'react-native-blurhash';
import FastImage from 'react-native-fast-image';

const SCREEN_WIDTH = Dimensions.get('screen').width;

const carouselWidth = SCREEN_WIDTH;
const ImageListModal = ({
  imageList,
  isVisible,
  visibleTileIndex = 0,
  onClose,
  type,
  title,
}: Omit<Props, 'changeIndex'>) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  return (
    <Modal
      transparent
      animationType="fade"
      visible={isVisible}
      onRequestClose={onClose}
    >
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose}>
          <BlurView style={styles.background} />
        </Pressable>
        <StyledText
          style={{ textAlign: 'center', color: colors._newColors.common.white }}
        >
          {title}
        </StyledText>
        <View style={styles.carouselWrapper}>
          <PageCarousel
            bulletColor={colors._newColors.common.white}
            bulletCount={imageList.length}
            initialScrollIndex={visibleTileIndex}
            width={carouselWidth}
            onActiveBulletIndexChange={(index) => setCurrentIndex(index)}
          >
            {imageList.map((item, index) => {
              return (
                <RenderItem
                  key={item.uri}
                  item={item}
                  playVideo={currentIndex == index}
                  type={type as string}
                />
              );
            })}
          </PageCarousel>
        </View>
      </View>
    </Modal>
  );
};

export default ImageListModal;

const RenderItem = ({
  item,
  type,
}: {
  item: { uri: string; contentBlurhash?: string };
  type: string;
  // eslint-disable-next-line react/boolean-prop-naming
  playVideo?: boolean;
}) => {
  const hasBlurhash = !!item.contentBlurhash;

  //TODO handle blur

  return (
    <Pressable style={styles.tileWrapper} onPress={() => console.log('popop')}>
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
            source={{ uri: item.uri }}
            style={styles.tileCover}
          />
        </Show>
      </Show>
      <FastImage
        resizeMode="contain"
        source={{ uri: item.uri }}
        style={styles.tileImage}
      />
    </Pressable>
  );
};
