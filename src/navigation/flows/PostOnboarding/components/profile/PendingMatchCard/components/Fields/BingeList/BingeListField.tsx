import { Pressable, View, ViewStyle } from 'react-native';

import ImageWithSkeleton from '../../../../ImageWithSkeleton';
import { IconButton, PlusIcon, Show, StyledText } from '@components';

import { useModalDisclosure } from '@hooks';

import styles from './styles';

import type { Props } from './types';
import { FlatList } from 'react-native-gesture-handler';
import ImageListModal from '../../../../ImageListModal';
import ComplimentSection from '../../ComplimentSection';
import { colors, dimensions } from '@foundation';

const BingeListField = ({
  data,
  ownerName,
  variant,
  matchType,
  showEmptyState = false,
  onAddItem,
  likeSectionButton,
}: Props) => {
  const { isModalOpen, initialVisibleIndex, closeModal, openModal } =
    useModalDisclosure();
  const showPreview = likeSectionButton ? false : true;
  const modalTitle = `${ownerName}'s binge list`;
  const interestList = data.map((artist) => ({
    contentUrl: artist.thumbnailUrl,
    title: artist.name,
    externalId: artist.externalId,
  }));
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
    const showModal = () => {
      if (showPreview) openModal(index);
    };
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
        <StyledText style={styles.tileName} variant="b2-m">
          {item.name.length > 18 ? item.name.slice(0, 15) + '...' : item.name}
        </StyledText>
      </Pressable>
    );
  };

  const showComplimentSection = variant == 'green' && matchType === 'pending';

  const placeholders = Array(4).fill({});
  const renderEmptyCards = ({ index }) => {
    return (
      <Pressable key={`empty-card-${index}`}>
        <Pressable style={styles.emptyCardWrapper} onPress={onAddItem}>
          <View>
            <IconButton
              icon={
                <PlusIcon color={colors.common.white} size={dimensions[3]} />
              }
              onPress={onAddItem}
            />
          </View>
        </Pressable>
      </Pressable>
    );
  };

  return (
    <View style={{ gap: 1.5 }}>
      <View
        style={[
          styles.contentWrapper,
          backgroundStyles,
          !showComplimentSection ? bottomBorderStyles : null,
        ]}
      >
        <View style={styles.headerWrap}>
          <StyledText style={styles.title} variant="h4">
            My binge list
          </StyledText>
          <Show when={!!likeSectionButton}>
            <View style={styles.likeThumbIconWrap}>{likeSectionButton}</View>
          </Show>
        </View>
        <Show
          when={!showEmptyState}
          fallback={
            <FlatList
              horizontal
              contentContainerStyle={styles.emptyDataContentStyle}
              data={placeholders}
              renderItem={renderEmptyCards}
              showsHorizontalScrollIndicator={false}
            />
          }
        >
          <FlatList
            horizontal
            contentContainerStyle={styles.dataContentStyle}
            data={data}
            renderItem={renderItem}
            scrollEnabled={interestList.length > 2}
            showsHorizontalScrollIndicator={false}
          />
        </Show>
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
