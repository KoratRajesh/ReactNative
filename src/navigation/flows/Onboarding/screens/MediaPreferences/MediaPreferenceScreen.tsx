import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';

import { colors, dimensions } from '@foundation';

import {
  ScreenFrame,
  ShuffleIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import { ProfileProgressBar } from '../../components';

import { useProfileProgress } from '../../hooks';

import { type Props } from './types';

import styles from './styles';
import { ItemRow } from './components';
import interestReducer, {
  InterestReducerPayload,
  InterestReducerState,
} from '../../utils/interestReducer';
import { UnregisteredArtist, UserProfile } from '@types';
import { useReducer } from 'react';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { useUserDetailsMutation } from '@hooks';
import Toast from 'react-native-toast-message';

const ITEMS_MAX_COUNT: number =
  Constants.expoConfig?.extra?.userPlaylistMaxCount;

const MediaPreferenceScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };
  const { mutate } = useUserDetailsMutation({
    onError: (_, __, oldData) => {
      if (oldData?.artists) {
        dispatch({ action: 'RE_INITIALIZE', list: oldData.artists });
      }

      Toast.show({
        text1: 'Failed to save artists. Please try again later.',
        type: 'warning',
      });
    },
  });

  const increaseProgress = useProfileProgress(
    (progress) => progress.increaseProgress
  );
  const [{ items: musicItems }, dispatch] = useReducer(
    (
      state: InterestReducerState<UnregisteredArtist>,
      payload: InterestReducerPayload<UnregisteredArtist>
    ) => interestReducer<UnregisteredArtist>(state, payload),
    { items: new Map() }
  );
  // Remove this when we have a better way to handle this
  const updateOnServer = (artistsDataMap: Map<string, UnregisteredArtist>) => {
    /**
     * TODO: Enable passing the array of artists to mutation and move all this logic
     * inside the mutation hook.
     */
    const artistIdList: string[] = [];
    let artistDataSource: string | undefined;
    artistsDataMap.forEach((artist) => {
      artistIdList.push(artist.externalId);

      /**
       * Currently, it is assumed that only one source is used for fetching artists data.
       * In case it happens to have multiple sources, a batching mechanism is needed where
       * data is grouped into batches based on their source and updated on server as per
       * backend allows.
       */
      artistDataSource = artist.externalSource;
    });

    queryClient.setQueryData(
      QueryKeyGenerator.SelfUser(),
      (oldData: UserProfile) => {
        return {
          ...oldData,
          artists: Array.from(artistsDataMap.values()),
        };
      }
    );

    mutate({
      artists: {
        externalIds: artistIdList,
        externalSource: artistDataSource,
      },
    });
  };

  const replaceItemsAndCloseSheet = (
    items: Map<string, UnregisteredArtist>
  ) => {
    dispatch({
      items,
      action: 'REPLACE_ALL',
      callback: updateOnServer,
    });
  };
  console.log(
    musicItems.size,
    replaceItemsAndCloseSheet,
    increaseProgress,
    ITEMS_MAX_COUNT,
    navigation.getState()
  );
  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.innerWrapper}>
          <ProfileProgressBar />
          <View style={styles.headerText}>
            <StyledText>🎬 Your go-to binge list</StyledText>
            <StyledText style={styles.extraMetaText}>0 of 4 added</StyledText>
          </View>

          {/* <SearchArtists
              initialItems={musicItems}
              maxItemsCount={ITEMS_MAX_COUNT}
              onSave={replaceItemsAndCloseSheet}
            /> */}
          <View style={styles.dividerWrapper}>
            <View style={styles.divider} />
            <StyledText style={styles.dividerOR} variant="b2-m">
              or
            </StyledText>
            <View style={styles.divider} />
          </View>
          <View style={styles.suggestionWrapper}>
            <View style={styles.suggestionTopBar}>
              <StyledText style={styles.suggestionHeader}>
                Pick through suggestion
              </StyledText>
              <TopNavIconButton icon={<ShuffleIcon />} />
            </View>
            <View style={styles.suggestionBody}>
              <StyledText style={{ color: colors.onyxBlue }} variant="b2-m">
                Select movies/shows you like
              </StyledText>
              <ItemRow
                items={musicItems}
                maxItemsCount={4}
                onRemove={(i) => console.log(i)}
              />
            </View>
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default MediaPreferenceScreen;
