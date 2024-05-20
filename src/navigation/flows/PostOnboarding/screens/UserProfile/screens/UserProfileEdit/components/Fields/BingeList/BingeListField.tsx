import {
  forwardRef,
  ReactNode,
  useEffect,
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
  StyledText,
} from '@components';
import BottomSheetContent from './BottomSheetContent';
import CarouselAddCard from '../../CarouselAddCard';
import CarouselImageCard from '../../CarouselImageCard';
import SectionHeader from '../../SectionHeader';

import { useQueryClient, useToast } from '@providers';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import {
  interestReducer,
  InterestReducerPayload,
  InterestReducerState,
} from '../../../utils';

import styles from './styles';
import { borderWidths, colors } from '@foundation';

import type { UnregisteredWatchlistItem, UserProfile } from '@types';
import type { FieldRef } from '../types';
import { AnalyticsManager, EventEnum } from '@managers';
import { QueryKeyGenerator } from '@utils';
import type { Props } from './types';
const ITEMS_MAX_COUNT: number =
  Constants.expoConfig?.extra?.userBingeListMaxCount;
const ITEM_NAME_CHAR_LIMIT = 25;

const TILE_ASPECT_RATIO = 590 / 908;

const BingeListField = forwardRef<FieldRef, Props>(
  ({ navigateToWatchlistPreferences }, ref) => {
    const [{ items: mediaItems }, dispatch] = useReducer(
      (
        state: InterestReducerState<UnregisteredWatchlistItem>,
        payload: InterestReducerPayload<UnregisteredWatchlistItem>
      ) => interestReducer<UnregisteredWatchlistItem>(state, payload),
      { items: new Map() }
    );

    const hasData = mediaItems.size > 0;
    const addedItemsCountLabel = `Added ${mediaItems.size} of ${ITEMS_MAX_COUNT} movies/shows`;

    const { data: watchList } = useUserDetailsQuery({
      select: (userData) => userData.watchlist ?? [],
      notifyOnChangeProps: ['data'],
    });

    useEffect(() => {
      if (watchList) {
        dispatch({ action: 'RE_INITIALIZE', list: watchList });
      }
    }, [watchList]);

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

    const queryClient = useQueryClient();

    const updateOnServer = (
      watchlistDataMap: Map<number, UnregisteredWatchlistItem>
    ) => {
      const watchlistItemList: {
        externalId: number;
        type: string;
      }[] = [];
      queryClient.setQueryData(
        QueryKeyGenerator.SelfUser(),
        (oldData: UserProfile) => {
          return {
            ...oldData,
            watchlist: Array.from(watchlistDataMap.values()),
          };
        }
      );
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
    const openSheet = () => {
      navigateToWatchlistPreferences();
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfile,
        eventName: 'Edit Movies Button',
      });
    };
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
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfileBingelist,
        eventName: 'Save Button',
        properties: {
          watchlist: Array.from(items.values())
            .map((item) => item.externalId)
            .join(','),
        },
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
        <View key={item.externalId} style={styles.carouselContentCardWrapper}>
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
        </View>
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
          <>
            <View style={styles.wrapper}>
              <View style={styles.contentWrapper}>
                <SectionHeader
                  heading="My binge list"
                  subHeading={addedItemsCountLabel}
                />
                <Carousel
                  isNested
                  aspectRatio={TILE_ASPECT_RATIO}
                  columnsPerTile={4}
                  hasBullets={false}
                  widthDeviation={2 * borderWidths.normal}
                >
                  {renderedAddShowTile}
                  {renderedTiles}
                </Carousel>
              </View>
            </View>
            <Divider color={colors._newColors.divider.dividerBlueDiv} />
          </>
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
  }
);

export default BingeListField;
