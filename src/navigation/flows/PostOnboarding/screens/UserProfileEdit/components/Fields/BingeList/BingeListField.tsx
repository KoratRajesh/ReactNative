import {
  forwardRef,
  ReactNode,
  useImperativeHandle,
  useReducer,
  useRef,
} from 'react';
import { View } from 'react-native';
import Constants from 'expo-constants';

import {
  BottomSheet,
  BottomSheetRef,
  Carousel,
  Divider,
  Show,
  Stack,
  StyledText,
} from '@components';
import BottomSheetContent from './BottomSheetContent';
import CarouselAddCard from '../../CarouselAddCard';
import CarouselImageCard from '../../CarouselImageCard';
import SectionHeader from '../../SectionHeader';

import { useToast } from '@providers';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import {
  interestReducer,
  InterestReducerPayload,
  InterestReducerState,
} from '../../../utils';

import styles from './styles';
import { borderWidths, dimensions } from '@foundation';

import { UnregisteredWatchlistItem } from '@types';
import { FieldRef } from '../types';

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

const BingeListField = forwardRef<FieldRef>((_, ref) => {
  const [{ items: mediaItems }, dispatch] = useReducer(
    (
      state: InterestReducerState<UnregisteredWatchlistItem>,
      payload: InterestReducerPayload<UnregisteredWatchlistItem>
    ) => interestReducer<UnregisteredWatchlistItem>(state, payload),
    { items: new Map() }
  );

  const hasData = mediaItems.size > 0;
  const addedItemsCountLabel = `Added ${mediaItems.size} of ${ITEMS_MAX_COUNT} movies/shows`;

  useUserDetailsQuery({
    select: (userData) => userData.watchlist ?? [],
    notifyOnChangeProps: ['data'],
    onSuccess: (watchlist) => {
      dispatch({ action: 'INITIALIZE', list: watchlist });
    },
  });

  const showToast = useToast();
  const { mutate } = useUserDetailsMutation({
    onError: (_, __, oldData) => {
      if (oldData?.watchlist) {
        dispatch({ action: 'RE_INITIALIZE', list: oldData.watchlist });
      }

      showToast({
        label: 'Failed to save binge list. Please try again later.',
        type: 'warning',
      });
    },
  });
  const updateOnServer = (
    watchlistDataMap: Map<number, UnregisteredWatchlistItem>
  ) => {
    const watchlistItemList: {
      externalId: number;
      type: string;
    }[] = [];

    /**
     * TODO: Enable passing the array of shows to mutation and move all this logic inside
     * the mutation hook.
     */
    let watchlistDataSource: string | undefined;
    watchlistDataMap.forEach((item) => {
      watchlistItemList.push({
        externalId: item.externalId,
        type: item.type,
      });

      /**
       * Currently, it is assumed that only one source is used for fetching watchlist
       * data. In case it happens to have multiple sources, a batching mechanism is needed
       * where data is grouped into batches based on their source and updated on server as
       * per backend allows.
       */
      watchlistDataSource = item.externalSource;
    });

    mutate({
      watchlist: {
        entities: watchlistItemList,
        externalSource: watchlistDataSource,
      },
    });
  };

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const openSheet = () => bottomSheetRef.current?.present();
  useImperativeHandle(ref, () => ({ onAddField: openSheet }));

  const replaceItemsAndCloseSheet = (
    items: Map<number, UnregisteredWatchlistItem>
  ) => {
    bottomSheetRef.current?.dismiss();
    dispatch({
      items,
      action: 'REPLACE_ALL',
      callback: updateOnServer,
    });
  };

  const renderedTiles: ReactNode[] = [];
  mediaItems.forEach((item) => {
    const removeItem = () => {
      dispatch({
        item,
        action: 'REMOVE',
        callback: updateOnServer,
      });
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

  const renderedAddShowTile =
    mediaItems.size < ITEMS_MAX_COUNT ? (
      <View style={styles.carouselAddCardWrapper}>
        <CarouselAddCard onPress={openSheet} />
      </View>
    ) : null;

  return (
    <>
      <Show when={hasData}>
        <Stack gap={dimensions[7]} style={styles.wrapper}>
          <Divider />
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
        </Stack>
      </Show>

      <BottomSheet ref={bottomSheetRef}>
        <BottomSheetContent
          initialItems={mediaItems}
          maxItemsCount={ITEMS_MAX_COUNT}
          onSave={replaceItemsAndCloseSheet}
        />
      </BottomSheet>
    </>
  );
});

export default BingeListField;
