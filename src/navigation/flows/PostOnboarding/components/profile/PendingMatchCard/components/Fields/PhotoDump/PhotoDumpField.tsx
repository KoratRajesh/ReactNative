import { Pressable, View } from 'react-native';

import ImageListModal from '../../../../ImageListModal';
import ImageWithSkeleton from '../../../../ImageWithSkeleton';
import { Carousel, StyledText } from '@components';

import { useModalDisclosure } from '@hooks';

import styles from './styles';

import type { Props } from './types';

const PhotoDumpField = ({ data, ownerName }: Props) => {
  const modalTitle = `${ownerName}'s photo dump`;
  const { isModalOpen, initialVisibleIndex, closeModal, openModal } =
    useModalDisclosure();

  const renderedImages = data.map((imageUrl, index) => {
    const showModal = () => openModal(index);

    return (
      <Pressable key={imageUrl} style={styles.tile} onPress={showModal}>
        <ImageWithSkeleton source={imageUrl} style={styles.image} />
      </Pressable>
    );
  });

  return (
    <>
      <View style={styles.contentWrapper}>
        <StyledText style={styles.title} variant="b1-m">
          My photo dump
        </StyledText>
        <Carousel hasBullets isNested columnsPerTile={4}>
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

export default PhotoDumpField;
