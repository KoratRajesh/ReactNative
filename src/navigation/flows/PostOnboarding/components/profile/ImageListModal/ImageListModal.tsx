/**
 * A modal component that displays a list of images in a horizontal carousel along with bullets.
 * This component should be used only for images and not videos.
 * In case of videos, use the MediaListModal which is a similar component but supports videos as well.
 */
import { PageCarousel, Show, StyledText } from '@components';
import { Dimensions, Image, Pressable, StyleSheet, View } from 'react-native';

import { colors } from '@foundation';
import styles from './styles';

import ModalWrapper from '@components/oasis/ModalWrapper';
import FastImage from '@d11/react-native-fast-image';
import { useState } from 'react';
import { Blurhash } from 'react-native-blurhash';
import type { Props } from './types';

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
    <ModalWrapper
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
          <PageCarousel
            bulletColor={colors.common.white}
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
    </ModalWrapper>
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
    <Pressable style={styles.tileWrapper}>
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
