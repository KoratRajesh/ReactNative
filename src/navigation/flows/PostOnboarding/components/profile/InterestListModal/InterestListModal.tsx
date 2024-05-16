import { Dimensions, Modal, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { BlurView, OutlinedText, PageCarousel, StyledText } from '@components';

import styles from './styles';
import { colors, gridSystem } from '@foundation';

import type { Props } from './types';

const SCREEN_WIDTH = Dimensions.get('screen').width;

const InterestListModal = ({
  isVisible,
  list,
  title,
  visibleTileIndex = 0,
  onClose,
}: Props) => {
  const carouselWidth =
    SCREEN_WIDTH - 2 * gridSystem.screenGrid.horizontalPadding;

  const renderedTiles = list.map(({ contentUrl, title }) => {
    return (
      <View key={contentUrl} style={styles.tileWrapper}>
        <FastImage
          resizeMode="cover"
          source={{ uri: contentUrl }}
          style={styles.tileImage}
        />

        <StyledText style={styles.tileTitle} variant="b1-m">
          {title}
        </StyledText>
      </View>
    );
  });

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
        <OutlinedText shadowVariant="sm" variant="h3-pro">
          {title}
        </OutlinedText>
        <View style={styles.carouselWrapper}>
          <PageCarousel
            bulletColor={colors._newColors.common.white}
            bulletCount={list.length}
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

export default InterestListModal;
