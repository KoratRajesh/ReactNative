import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';

import ImageListModal from '../../../../ImageListModal';
import ImageWithSkeleton from '../../../../ImageWithSkeleton';
import { Carousel, StyledText } from '@components';

import { useModalDisclosure } from '@hooks';

import styles from './styles';

import type { Props } from './types';

const ASPECT_RATIO = 193 / 220;

const MemesField = ({ data, ownerName }: Props) => {
  const { isModalOpen, initialVisibleIndex, closeModal, openModal } =
    useModalDisclosure();
  const modalTitle = `${ownerName}'s Memes`;

  const renderedImages = data.map((imageUrl, index) => {
    const showModal = () => openModal(index);

    return (
      <Pressable key={imageUrl} style={styles.tile} onPress={showModal}>
        <Image
          blurRadius={50}
          contentFit="cover"
          source={imageUrl}
          style={[styles.image, styles.coverImage]}
        />
        <ImageWithSkeleton
          contentFit="contain"
          source={imageUrl}
          style={styles.image}
        />
      </Pressable>
    );
  });

  return (
    <>
      <View style={styles.contentWrapper}>
        <StyledText style={styles.title} variant="b1-m">
          My life in memes
        </StyledText>
        <Carousel
          hasBullets
          isNested
          aspectRatio={ASPECT_RATIO}
          columnsPerTile={4}
        >
          {renderedImages}
        </Carousel>
      </View>
      <ImageListModal
        imageList={data}
        isVisible={isModalOpen}
        title={modalTitle}
        visibleTileIndex={initialVisibleIndex}
        onClose={closeModal}
      />
    </>
  );
};

export default MemesField;
