import { Pressable, View, ViewStyle } from 'react-native';

import ImageWithSkeleton from '../../../../ImageWithSkeleton';
import { Show, StyledText } from '@components';

import { useModalDisclosure } from '@hooks';

import styles from './styles';

import type { Props } from './types';
import { FlatList } from 'react-native-gesture-handler';
import ImageListModal from '../../../../ImageListModal';
import ComplimentSection from '../../ComplimentSection';
import { colors, dimensions } from '@foundation';

const BingeListField = ({ data, ownerName, variant, matchType }: Props) => {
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

  const renderItem = ({ item, index }) => {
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
            variant={variant}
          />
        </View>
        <StyledText style={styles.tileName} variant="c1-m">
          {item.name.length > 18 ? item.name.slice(0, 18) + '...' : item.name}
        </StyledText>
      </Pressable>
    );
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
          My binge list
        </StyledText>
        <FlatList
          horizontal
          contentContainerStyle={{ paddingHorizontal: dimensions[4] }}
          data={data}
          renderItem={renderItem}
          showsHorizontalScrollIndicator={false}
        />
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
          section="WATCHLIST"
          variant={variant}
        />
      </Show>
    </View>
  );
};

export default BingeListField;
