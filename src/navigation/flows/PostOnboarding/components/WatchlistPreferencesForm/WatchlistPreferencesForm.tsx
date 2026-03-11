import { Keyboard, TouchableWithoutFeedback, View } from 'react-native';

import { Show, StyledText } from '@components';
import styles from './styles';
import Constants from 'expo-constants';
import { UserProfile } from '@types';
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
  useContext,
} from 'react';
import Toast from 'react-native-toast-message';
import {
  useOnboardingStepsCompletion,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import type { Props, WatchlistItem, WatchlistPreferenceRef } from './types';
import { SearchArtists, SuggestionContainer } from './components';
import { SuggestionRef } from './components/SuggestionContainer/types';

import { SearchTermSetterContext } from '@navigation/flows/Onboarding/screens/ArtistPreferences/providers/SearchTermValueContext';
import { AnalyticsManager, EventEnum } from '@managers';

const ITEMS_MAX_COUNT: number =
  Constants.expoConfig?.extra?.userPlaylistMaxCount;

const WatchlistPreferencesForm = forwardRef<WatchlistPreferenceRef, Props>(
  ({ onSuccess, flow, handleCountChange, hideHeader = false }, ref) => {
    const setSearchTerm = useContext(SearchTermSetterContext);
    const queryClient = useQueryClient();
    const suggestionRef = useRef<SuggestionRef>(null);
    const sendSearchEventRef = useRef(false);
    const firstCheck = useRef(false);
    const apiCalled = useRef(false);
    const [{ items: musicItems }, dispatch] = useReducer(
      (
        state: InterestReducerState<WatchlistItem>,
        payload: InterestReducerPayload<WatchlistItem>
      ) => interestReducer<WatchlistItem>(state, payload),
      { items: new Map() }
    );

    const { getFailedKeysWithValues, storeStepStatusLocally } =
      useOnboardingStepsCompletion();
    const onSuccessMutation = useCallback(() => {
      if (onSuccess) {
        onSuccess();
        const watchList: {
          externalId: number;
          selectedFrom: 'search' | 'initial' | 'suggestion';
        }[] = [];
        musicItems.forEach((value) => {
          watchList.push({
            externalId: value.externalId,
            selectedFrom: value.selectedFrom,
          });
        });
      }
    }, [musicItems, onSuccess]);

    const { mutate } = useUserDetailsMutation({
      onError: (_, __, oldData) => {
        if (oldData?.watchlist) {
          const list: WatchlistItem[] = [];
          oldData.watchlist.forEach((item) => {
            list.push({ ...item, selectedFrom: 'initial' });
          });
          dispatch({ action: 'RE_INITIALIZE', list });
        }
        Toast.show({
          text1: 'Failed to save binge list. Please try again later.',
          type: 'warningToast',
        });
      },
      onSuccess: () => {
        onSuccessMutation();
      },
    });

    const updateOnServer = useCallback(
      (watchlistDataMap: Map<number, WatchlistItem>) => {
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
        const mutationObj = {
          watchlist: {
            entities: watchlistItemList,
            externalSource: watchlistDataSource,
          },
        };
        if (flow == 'onboarding') {
          storeStepStatusLocally('watchlist', {
            watchlist: {
              entities: watchlistItemList,
              externalSource: watchlistDataSource,
            },
          });
          mutationObj['onboardingStatus'] = 'WATCHLIST';
          mutationObj['isOnboarding'] = true;
          Object.assign(mutationObj, getFailedKeysWithValues('watchlist'));
        }
        if (!apiCalled.current) {
          apiCalled.current = true;
          mutate(mutationObj);
        } else {
          apiCalled.current = false;
        }
      },
      [
        flow,
        getFailedKeysWithValues,
        mutate,
        queryClient,
        storeStepStatusLocally,
      ]
    );

    const onPressContinue = useCallback(
      (items: Map<number, WatchlistItem>) => {
        dispatch({
          items,
          action: 'REPLACE_ALL',
          callback: updateOnServer,
        });
      },
      [updateOnServer]
    );
    const { data: watchList } = useUserDetailsQuery({
      select: (userData) => userData.watchlist ?? [],
      notifyOnChangeProps: ['data'],
    });

    const addSearchArtist = (item: WatchlistItem) => {
      if (flow === 'onboarding') {
        if (!sendSearchEventRef.current) {
          sendSearchEventRef.current = true;
          AnalyticsManager.logEvent({
            eventType: EventEnum.OnboardingBingelist,
            eventName: 'Adding from search',
          });
        }
      } else if (flow === 'edit-profile') {
        if (!sendSearchEventRef.current) {
          sendSearchEventRef.current = true;
          AnalyticsManager.logEvent({
            eventType: EventEnum.EditProfileBingelist,
            eventName: 'Adding from search',
          });
        }
      }
      addArtist(item);
    };

    const addArtist = (item: WatchlistItem) => {
      const musicKeysMap = Array.from(musicItems.keys());
      if (musicKeysMap.includes(item.externalId)) {
        Toast.show({
          text1: 'You have already added this movie',
          type: 'warningToast',
        });
      } else {
        dispatch({ item, action: 'ADD' });
        const newMap = new Map(musicItems);
        newMap.set(item.externalId, item);
        handleCountChange(newMap.size, newMap);
      }
    };

    const removeArtist = (item: WatchlistItem) => {
      Keyboard.dismiss();
      dispatch({ item, action: 'REMOVE' });
      const newMap = new Map(musicItems);
      newMap.delete(item.externalId);
      handleCountChange(newMap.size, newMap);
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
      if (watchList) {
        const list: WatchlistItem[] = [];
        watchList.forEach((item) => {
          list.push({ ...item, selectedFrom: 'initial' });
        });

        dispatch({ action: 'INITIALIZE', list });
        if (!firstCheck.current) {
          handleCountChange(
            watchList.length,
            new Map(list.map((i) => [i.externalId, i]))
          );
          firstCheck.current = true;
        }
        // handleCountChange(watchList.length);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [watchList]);

    const onScreenPress = () => {
      Keyboard.dismiss();
      if (setSearchTerm) {
        setSearchTerm('');
      }
    };

    return (
      <TouchableWithoutFeedback onPress={onScreenPress}>
        <View style={{ gap: 24, marginTop: 8 }}>
          <Show when={!hideHeader}>
            <View style={styles.headerText}>
              <StyledText style={styles.titleText} variant="h3">
                {flow === 'onboarding'
                  ? `🎬 Add your favourite Movies & T.V. Shows`
                  : `🎬 Flaunt your binge list`}
              </StyledText>
              <StyledText style={styles.extraMetaText}>
                {musicItems.size} of {ITEMS_MAX_COUNT} added to your profile
              </StyledText>
            </View>
          </Show>
          <View style={{ gap: flow === 'onboarding' ? 32 : 12 }}>
            <SearchArtists
              flow={flow}
              initialItems={musicItems}
              maxItemsCount={ITEMS_MAX_COUNT}
              onAdd={addSearchArtist}
              onRemove={removeArtist}
            />
            <View style={styles.dividerWrapper}>
              <View style={styles.divider} />
              <StyledText style={styles.dividerText} variant="b2-m">
                or
              </StyledText>
              <View style={styles.divider} />
            </View>
            <View style={{ zIndex: -1 }}>
              <SuggestionContainer
                ref={suggestionRef}
                flow={flow}
                items={musicItems}
                onAdd={addArtist}
              />
            </View>
          </View>
        </View>
      </TouchableWithoutFeedback>
    );
  }
);

export default WatchlistPreferencesForm;
