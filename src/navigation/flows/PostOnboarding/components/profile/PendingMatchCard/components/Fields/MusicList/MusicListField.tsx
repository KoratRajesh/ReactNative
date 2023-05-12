import { Pressable, View } from 'react-native';

import InterestListModal from '../../../../InterestListModal';
import { StyledText, TileChip } from '@components';

import { useModalDisclosure } from '@hooks';

import styles from './styles';

import type { Props } from './types';

const MusicListField = ({ data, ownerName }: Props) => {
  const { isModalOpen, closeModal, openModal } = useModalDisclosure();
  const modalTitle = `${ownerName}'s artists`;
  const interestList: Array<{ contentUrl: string; title: string }> = [];

  const renderedChips = data.map((artist) => {
    interestList.push({
      contentUrl: artist.thumbnailUrl,
      title: artist.name,
    });

    return (
      <Pressable key={artist.externalId} onPress={openModal}>
        <TileChip imageUrl={artist.thumbnailUrl} label={artist.name} />
      </Pressable>
    );
  });

  return (
    <>
      <View style={styles.contentWrapper}>
        <StyledText style={styles.title} variant="b1-m">
          My playlist
        </StyledText>
        <View style={styles.chipsWrapper}>{renderedChips}</View>
      </View>
      <InterestListModal
        isVisible={isModalOpen}
        list={interestList}
        title={modalTitle}
        onClose={closeModal}
      />
    </>
  );
};

export default MusicListField;
