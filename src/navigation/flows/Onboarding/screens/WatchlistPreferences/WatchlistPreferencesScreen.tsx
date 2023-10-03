import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';

import { dimensions } from '@foundation';

import { BaseButton, ScreenFrame, StyledText } from '@components';
import { ProfileProgressBar } from '../../components';

import { useProfileProgress } from '../../hooks';

import { type Props } from './types';

import styles from './styles';
import interestReducer, {
  InterestReducerPayload,
  InterestReducerState,
} from '../../utils/interestReducer';
import { SearchArtists, SuggestionContainer } from './components';
import { UnregisteredWatchlistItem, UserProfile } from '@types';
import { useEffect, useReducer, useState } from 'react';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { useUserDetailsMutation, useUserDetailsQuery, useAuth } from '@hooks';
import Toast from 'react-native-toast-message';

const ITEMS_MAX_COUNT: number =
  Constants.expoConfig?.extra?.userPlaylistMaxCount;

const ArtistPreferencesScreen = ({ navigation }: Props) => {
  const authToken = useAuth((auth) => auth.token);
  console.log(authToken);
  const { top } = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };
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
      increaseProgress();
      setLoading(false);
      navigation.navigate('ArtistPreferences');
    },
  });

  const increaseProgress = useProfileProgress(
    (progress) => progress.increaseProgress
  );
  const [{ items: musicItems }, dispatch] = useReducer(
    (
      state: InterestReducerState<UnregisteredWatchlistItem>,
      payload: InterestReducerPayload<UnregisteredWatchlistItem>
    ) => interestReducer<UnregisteredWatchlistItem>(state, payload),
    { items: new Map() }
  );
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

  const onPressContinue = (items: Map<number, UnregisteredWatchlistItem>) => {
    setLoading(true);
    dispatch({
      items,
      action: 'REPLACE_ALL',
      callback: updateOnServer,
    });
  };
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
      return;
    }
    dispatch({ item, action: 'ADD' });
  };

  const removeArtist = (item: UnregisteredWatchlistItem) => {
    dispatch({ item, action: 'REMOVE' });
  };

  useEffect(() => {
    if (artistList) {
      dispatch({ action: 'INITIALIZE', list: artistList });
    }
  }, [artistList]);
  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.innerWrapper}>
          <ProfileProgressBar />
          <View style={styles.headerText}>
            <StyledText>🎬 Your go-to binge list</StyledText>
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
            items={musicItems}
            screenName="watchList"
            onAdd={addArtist}
          />
        </View>
      </View>
      <View style={styles.buttonWrapper}>
        <BaseButton
          isDisabled={loading}
          isLoading={loading}
          label="Continue"
          onPress={() => onPressContinue(musicItems)}
        />
      </View>
    </ScreenFrame>
  );
};

export default ArtistPreferencesScreen;
