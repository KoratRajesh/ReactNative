import { Pressable, View } from 'react-native';

// import ImageWithSkeleton from '../../../../ImageWithSkeleton';
// import InterestListModal from '../../../../InterestListModal';
import { StyledText } from '@components';

import { useModalDisclosure } from '@hooks';

import styles from './styles';

import type { Props } from './types';
import { FlatList } from 'react-native-gesture-handler';
import {
  ImageWithSkeleton,
  InterestListModal,
} from '@navigation/flows/PostOnboarding/components';

const BingeListField = ({ data, ownerName }: Props) => {
  const { isModalOpen, initialVisibleIndex, closeModal, openModal } =
    useModalDisclosure();
  const modalTitle = `${ownerName}'s binge list`;
  const interestList: Array<{ contentUrl: string; title: string }> = data.map(
    (list) => {
      return {
        contentUrl: list.thumbnailUrl,
        title: list.name,
      };
    }
  );
  return (
    <>
      <View style={styles.contentWrapper}>
        <StyledText style={styles.title} variant="h4">
          My binge list
        </StyledText>
        <FlatList
          horizontal
          data={data}
          renderItem={({ item, index }) => {
            const showModal = () => openModal(index);

            return (
              <Pressable
                key={item.externalId}
                style={styles.tileWrapper}
                onPress={showModal}
              >
                <View style={styles.tile}>
                  <ImageWithSkeleton
                    imageStyle={styles.image}
                    source={{ uri: item.thumbnailUrl }}
                  />
                </View>
                <StyledText style={styles.tileName} variant="c1-m">
                  {item.name.length > 18
                    ? item.name.slice(0, 18) + '...'
                    : item.name}
                </StyledText>
              </Pressable>
            );
          }}
        />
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
