import { Pressable, View } from 'react-native';

import { StyledText, TileChip } from '@components';

import { useModalDisclosure } from '@hooks';

import styles from './styles';

import type { Props } from './types';
import { InterestListModal } from '@navigation/flows/PostOnboarding/components';

const MusicListField = ({ data, ownerName, variant }: Props) => {
  const modalTitle = `${ownerName}'s artists`;
  const { isModalOpen, initialVisibleIndex, closeModal, openModal } =
    useModalDisclosure();
  const interestList: Array<{ contentUrl: string; title: string }> = [];

  const renderedChips = data.map((artist, index) => {
    const showModal = () => openModal(index);
    interestList.push({
      contentUrl: artist.thumbnailUrl,
      title: artist.name,
    });

    return (
      <Pressable key={artist.externalId} onPress={showModal}>
        <TileChip
          background="white"
          imageUrl={artist.thumbnailUrl}
          label={artist.name}
          variant={variant === 'blue' ? 'experimental' : 'pending-match'}
        />
      </Pressable>
    );
  });

  return (
    <>
      <View style={styles.contentWrapper}>
        <StyledText style={styles.title} variant="h4">
          My playlist
        </StyledText>
        <View style={styles.chipsWrapper}>{renderedChips}</View>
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

export default MusicListField;
