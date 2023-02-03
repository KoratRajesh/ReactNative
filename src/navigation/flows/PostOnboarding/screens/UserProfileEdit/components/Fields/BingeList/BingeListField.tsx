import { ReactNode, useReducer, useRef } from 'react';
import { View } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import Constants from 'expo-constants';

import { Carousel, Stack, StyledText } from '@components';
import BottomSheetContent from './BottomSheetContent';
import BottomSheet from '../../BottomSheet';
import CarouselAddCard from '../../CarouselAddCard';
import CarouselImageCard from '../../CarouselImageCard';
import SectionHeader from '../../SectionHeader';

import { interestReducer } from '../../../utils';

import styles from './styles';
import { borderWidths, dimensions } from '@foundation';

import { UnregisteredWatchlistItem } from '@types';

const ITEMS_MAX_COUNT: number =
  Constants.expoConfig?.extra?.userBingeListMaxCount;
const ITEM_NAME_CHAR_LIMIT = 25;

/**
 * dimensions[2] is the extra top padding space added to carousel to avoid cropping of
 * cross buttons. dimensions[4] is the actual gap between header and carousel tile's top
 * edge.
 */
const HEADER_CAROUSEL_GAP = dimensions[4] - dimensions[2];
const TILE_ASPECT_RATIO = 590 / 900;

const BingeListField = () => {
  // TODO: Integrate with backend.
  const [{ items: mediaItems }, dispatch] = useReducer(
    (state, payload) =>
      interestReducer<UnregisteredWatchlistItem>(state, payload),
    {
      items: new Map(),
    }
  );

  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const openSheet = () => {
    bottomSheetRef.current?.present();
  };

  const replaceItemsAndCloseSheet = (
    items: Map<number, UnregisteredWatchlistItem>
  ) => {
    bottomSheetRef.current?.dismiss();
    dispatch({ action: 'REPLACE_ALL', items });
  };

  const renderedTiles: ReactNode[] = [];
  mediaItems.forEach((item) => {
    const removeItem = () => {
      dispatch({ action: 'REMOVE', item });
    };

    const name =
      item.name.length <= ITEM_NAME_CHAR_LIMIT
        ? item.name
        : `${item.name.substring(0, ITEM_NAME_CHAR_LIMIT)}...`;

    renderedTiles.push(
      <Stack
        key={item.externalId}
        gap={dimensions[3]}
        style={styles.carouselContentCardWrapper}
      >
        <View style={styles.carouselContentCard}>
          <CarouselImageCard
            resizeMode="cover"
            url={item.thumbnailUrl}
            onRemove={removeItem}
          />
        </View>
        <StyledText style={styles.carouselContentCardName} variant="b2-m">
          {name}
        </StyledText>
      </Stack>
    );
  });

  const addedItemsCountLabel = `Added ${mediaItems.size} of ${ITEMS_MAX_COUNT} movies/shows`;
  const renderedAddShowTile =
    mediaItems.size < ITEMS_MAX_COUNT ? (
      <View style={styles.carouselAddCardWrapper}>
        <CarouselAddCard onPress={openSheet} />
      </View>
    ) : null;

  return (
    <>
      <Stack gap={HEADER_CAROUSEL_GAP}>
        <SectionHeader
          heading="My binge list"
          subHeading={addedItemsCountLabel}
        />
        <Carousel
          hasBullets
          isNested
          aspectRatio={TILE_ASPECT_RATIO}
          columnsPerTile={4}
          widthDeviation={2 * borderWidths.normal}
          wrapperStyle={styles.carousel}
        >
          {renderedTiles}
          {renderedAddShowTile}
        </Carousel>
      </Stack>

      <BottomSheet ref={bottomSheetRef}>
        <BottomSheetContent
          initialItems={mediaItems}
          maxItemsCount={ITEMS_MAX_COUNT}
          onSave={replaceItemsAndCloseSheet}
        />
      </BottomSheet>
    </>
  );
};

export default BingeListField;
