import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useReducer,
  useRef,
} from 'react';
import { FlatList, Pressable, View } from 'react-native';
import Constants from 'expo-constants';

import {
  BottomSheet,
  BottomSheetRef,
  Divider,
  Show,
  StyledText,
} from '@components';
import BottomSheetContent from './BottomSheetContent';
import CarouselAddCard from '../../CarouselAddCard';
import CarouselImageCard from '../../CarouselImageCard';

import { useQueryClient } from '@providers';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import {
  interestReducer,
  InterestReducerPayload,
  InterestReducerState,
} from '../../../utils';

import styles from './styles';
import { colors } from '@foundation';

import type { UnregisteredWatchlistItem, UserProfile } from '@types';
import type { FieldRef } from '../types';

import { QueryKeyGenerator } from '@utils';
import type { Props } from './types';
import Toast from 'react-native-toast-message';
const ITEMS_MAX_COUNT: number =
  Constants.expoConfig?.extra?.userBingeListMaxCount;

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
    const addedItemsCountLabel = `Added ${mediaItems.size}/${ITEMS_MAX_COUNT}`;

    const { data: watchList } = useUserDetailsQuery({
      select: (userData) => userData.watchlist ?? [],
      notifyOnChangeProps: ['data'],
    });

    useEffect(() => {
      if (watchList) {
        dispatch({ action: 'RE_INITIALIZE', list: watchList });
      }
    }, [watchList]);

    const { mutate } = useUserDetailsMutation({
      onError: (_, __, oldData) => {
        if (oldData?.watchlist) {
          dispatch({ action: 'RE_INITIALIZE', list: oldData.watchlist });
        }

        Toast.show({
          text1: 'Failed to save binge list. Please try again later.',
          type: 'warningToast',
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
    };

    const removeItem = (item: UnregisteredWatchlistItem) => {
      dispatch({
        item,
        action: 'REMOVE',
        callback: updateOnServer,
      });
    };

    type BingeListItem =
      | { kind: 'tile'; id: string; item: UnregisteredWatchlistItem }
      | { kind: 'empty'; id: string };

    const tileItems: BingeListItem[] = Array.from(mediaItems.values()).map(
      (item) => ({ kind: 'tile', id: `tile-${item.externalId}`, item })
    );
    const emptyItems: BingeListItem[] = Array.from(
      { length: Math.max(0, ITEMS_MAX_COUNT - mediaItems.size) },
      (_, i) => ({ kind: 'empty', id: `empty-${i}` })
    );
    const listData: BingeListItem[] = [...tileItems, ...emptyItems];

    const renderBingeListCards = ({
      item,
      index,
    }: {
      item: BingeListItem;
      index: number;
    }) => {
      const isLast = index === ITEMS_MAX_COUNT - 1;
      return (
        <View style={isLast ? { marginRight: 8 } : null}>
          {item.kind === 'tile' ? (
            <View style={styles.carouselContentCardWrapper}>
              <View style={styles.carouselContentCard}>
                <CarouselImageCard
                  resizeMode="cover"
                  type="BingeList"
                  url={item.item.thumbnailUrl}
                  onRemove={() => removeItem(item.item)}
                />
              </View>
            </View>
          ) : (
            <Pressable style={styles.carouselAddCardWrapper}>
              <CarouselAddCard onPress={openSheet} />
            </Pressable>
          )}
        </View>
      );
    };

    return (
      <>
        <Show when={hasData}>
          <>
            <View style={styles.contentWrapper}>
              <View style={styles.headerWrapper}>
                <StyledText style={styles.titleText} variant="h4">
                  My binge list
                </StyledText>
                <StyledText style={styles.infoText} variant="b2-m">
                  {addedItemsCountLabel}
                </StyledText>
              </View>
              <View style={styles.itemsWrapper}>
                <FlatList
                  horizontal
                  contentContainerStyle={styles.listContent}
                  data={listData}
                  decelerationRate="fast"
                  keyExtractor={(item) => item.id}
                  renderItem={renderBingeListCards}
                  showsHorizontalScrollIndicator={false}
                />
              </View>
            </View>
            <Divider color={colors.divider.dividerBlueDiv} />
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
