import { Pressable, View, ViewStyle } from 'react-native';

import { Show, StyledText, TileChip } from '@components';

import { useModalDisclosure } from '@hooks';

import styles from './styles';

import type { Props } from './types';
import ImageListModal from '../../../../ImageListModal';
import { ScrollView } from 'react-native-gesture-handler';
import { colors, dimensions } from '@foundation';
import ComplimentSection from '../../ComplimentSection';

const MusicListField = ({ data, ownerName, variant, matchType }: Props) => {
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
  const backgroundStyles = {
    backgroundColor:
      variant === 'blue'
        ? colors.common.white
        : colors.greenShades.matchRecCard,
  };
  const bottomBorderStyles: ViewStyle = {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  };

  const showComplimentSection = variant == 'green' && matchType === 'pending';

  return (
    <View style={{ gap: 1.5 }}>
      <View
        style={[
          styles.contentWrapper,
          backgroundStyles,
          !showComplimentSection ? bottomBorderStyles : null,
        ]}
      >
        <StyledText style={styles.title} variant="h4">
          My playlist
        </StyledText>
        <ScrollView
          horizontal
          contentContainerStyle={{ gap: 12, paddingHorizontal: dimensions[4] }}
          showsHorizontalScrollIndicator={false}
        >
          {renderedChips}
        </ScrollView>
      </View>
      <ImageListModal
        isVisible={isModalOpen}
        title={modalTitle}
        visibleTileIndex={initialVisibleIndex}
        imageList={interestList.map((interest) => ({
          uri: interest.contentUrl,
        }))}
        onClose={closeModal}
      />
      <Show when={showComplimentSection}>
        <ComplimentSection
          borderRadius={16}
          section="ARTISTS"
          variant={variant}
        />
      </Show>
    </View>
  );
};

export default MusicListField;
