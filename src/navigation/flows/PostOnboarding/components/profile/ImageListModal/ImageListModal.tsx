import { Dimensions, Modal, Pressable, View } from 'react-native';
import { Image } from 'expo-image';

import { BlurView, PageCarousel } from '@components';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

const SCREEN_WIDTH = Dimensions.get('screen').width;

const ImageListModal = ({
  imageList,
  isVisible,
  visibleTileIndex = 0,
  onClose,
}: Props) => {
  const carouselWidth = SCREEN_WIDTH;

  const renderedTiles = imageList.map((contentUrl) => {
    return (
      <View key={contentUrl} style={styles.tileWrapper}>
        <Image
          blurRadius={75}
          contentFit="cover"
          source={contentUrl}
          style={styles.tileCover}
        />
        <Image
          contentFit="contain"
          source={contentUrl}
          style={styles.tileImage}
        />
      </View>
    );
  });

  return (
    <Modal transparent visible={isVisible} onRequestClose={onClose}>
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose}>
          <BlurView style={styles.background} />
        </Pressable>
        <View style={styles.carouselWrapper}>
          <PageCarousel
            bulletColor={colors.white}
            initialScrollIndex={visibleTileIndex}
            width={carouselWidth}
          >
            {renderedTiles}
          </PageCarousel>
        </View>
      </View>
    </Modal>
  );
};

export default ImageListModal;
