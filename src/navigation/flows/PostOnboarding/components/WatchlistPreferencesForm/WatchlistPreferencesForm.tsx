import { Keyboard, View } from 'react-native';

import { StyledText } from '@components';
import styles from './styles';
import Constants from 'expo-constants';
import { UnregisteredWatchlistItem, UserProfile } from '@types';
import { interestReducer } from '@navigation/flows/Onboarding/utils';
import {
  InterestReducerPayload,
  InterestReducerState,
} from '@navigation/flows/Onboarding/utils/interestReducer';
import {
  forwardRef,
  useEffect,
  useReducer,
  useImperativeHandle,
  useCallback,
  useRef,
} from 'react';
import Toast from 'react-native-toast-message';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import type { Props, WatchlistPreferenceRef } from './types';
import { SearchArtists, SuggestionContainer } from './components';
import { SuggestionRef } from './components/SuggestionContainer/types';
const ITEMS_MAX_COUNT: number =
  Constants.expoConfig?.extra?.userPlaylistMaxCount;

const WatchlistPreferencesForm = forwardRef<WatchlistPreferenceRef, Props>(
  ({ onSuccess }, ref) => {
    const queryClient = useQueryClient();
    const suggestionRef = useRef<SuggestionRef>(null);
    const { mutate } = useUserDetailsMutation({
      onError: (_, __, oldData) => {
        if (oldData?.watchlist) {
          dispatch({ action: 'RE_INITIALIZE', list: oldData.watchlist });
        }
        Toast.show({
          text1: 'Failed to save artists. Please try again later.',
          type: 'warning',
        });
      },
      onSuccess: () => {
        if (onSuccess) {
          onSuccess();
        }
      },
    });

    const [{ items: musicItems }, dispatch] = useReducer(
      (
        state: InterestReducerState<UnregisteredWatchlistItem>,
        payload: InterestReducerPayload<UnregisteredWatchlistItem>
      ) => interestReducer<UnregisteredWatchlistItem>(state, payload),
      { items: new Map() }
    );
    const updateOnServer = useCallback(
      (watchlistDataMap: Map<number, UnregisteredWatchlistItem>) => {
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
      },
      [mutate, queryClient]
    );

    const onPressContinue = useCallback(
      (items: Map<number, UnregisteredWatchlistItem>) => {
        dispatch({
          items,
          action: 'REPLACE_ALL',
          callback: updateOnServer,
        });
      },
      [updateOnServer]
    );
    const { data: artistList } = useUserDetailsQuery({
      select: (userData) => userData.watchlist ?? [],
      notifyOnChangeProps: ['data'],
    });

    const addArtist = (item: UnregisteredWatchlistItem) => {
      const musicKeysMap = Array.from(musicItems.keys());
      if (musicKeysMap.includes(item.externalId)) {
        Toast.show({
          text1: 'You have already added this artist',
          type: 'warningToast',
        });
      } else {
        dispatch({ item, action: 'ADD' });
      }
    };

    const removeArtist = (item: UnregisteredWatchlistItem) => {
      Keyboard.dismiss();
      dispatch({ item, action: 'REMOVE' });
      suggestionRef.current?.onRemoveItem({ ...item, isSelected: false });
    };

    useImperativeHandle(
      ref,
      () => ({
        onSubmit: () => onPressContinue(musicItems),
        getWatchlistItems: () => musicItems,
      }),
      [musicItems, onPressContinue]
    );

    useEffect(() => {
      if (artistList) {
        dispatch({ action: 'INITIALIZE', list: artistList });
      }
    }, [artistList]);
    return (
      <>
        <View style={styles.headerText}>
          <StyledText variant="h3">🎬 Your go-to binge list</StyledText>
          <StyledText style={styles.extraMetaText}>
            {musicItems.size} of {ITEMS_MAX_COUNT} added
          </StyledText>
        </View>
        <SearchArtists
          initialItems={musicItems}
          maxItemsCount={ITEMS_MAX_COUNT}
          onAdd={addArtist}
          onRemove={removeArtist}
        />
        <View style={styles.dividerWrapper}>
          <View style={styles.divider} />
          <StyledText style={styles.dividerText} variant="b2-m">
            or
          </StyledText>
          <View style={styles.divider} />
        </View>
        <SuggestionContainer
          ref={suggestionRef}
          items={musicItems}
          screenName="watchList"
          onAdd={addArtist}
        />
      </>
    );
  }
);

export default WatchlistPreferencesForm;
