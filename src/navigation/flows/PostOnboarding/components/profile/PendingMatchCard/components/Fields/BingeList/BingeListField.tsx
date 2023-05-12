import { Pressable, View } from 'react-native';

import ImageWithSkeleton from '../../../../ImageWithSkeleton';
import InterestListModal from '../../../../InterestListModal';
import { Carousel, StyledText } from '@components';

import { useModalDisclosure } from '@hooks';

import styles from './styles';

import type { Props } from './types';

const ASPECT_RATIO = 193 / 295;

const BingeListField = ({ data, ownerName }: Props) => {
  const { isModalOpen, initialVisibleIndex, closeModal, openModal } =
    useModalDisclosure();
  const modalTitle = `${ownerName}'s binge list`;
  const interestList: Array<{ contentUrl: string; title: string }> = [];

  const renderedTiles = data.map((item, index) => {
    const showModal = () => openModal(index);

    interestList.push({
      contentUrl: item.thumbnailUrl,
      title: item.name,
    });

    return (
      <Pressable
        key={item.externalId}
        style={styles.tileWrapper}
        onPress={showModal}
      >
        <View style={styles.tile}>
          <ImageWithSkeleton
            imageStyle={styles.image}
            source={item.thumbnailUrl}
          />
        </View>
        <StyledText style={styles.tileName} variant="c1-m">
          {item.name}
        </StyledText>
      </Pressable>
    );
  });

  return (
    <>
      <View style={styles.contentWrapper}>
        <StyledText style={styles.title} variant="b1-m">
          My binge list
        </StyledText>
        <Carousel
          hasBullets
          isNested
          aspectRatio={ASPECT_RATIO}
          columnsPerTile={4}
        >
          {renderedTiles}
        </Carousel>
      </View>
      <InterestListModal
        isVisible={isModalOpen}
        list={interestList}
        title={modalTitle}
        visibleTileIndex={initialVisibleIndex}
        onClose={closeModal}
      />
    </>
  );
};

export default BingeListField;
