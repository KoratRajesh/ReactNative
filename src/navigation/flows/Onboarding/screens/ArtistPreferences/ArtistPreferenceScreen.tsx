import { Keyboard, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, dimensions } from '@foundation';

import { ArrowIcon, BaseButton, ScreenFrame, StyledText } from '@components';
import { ProfileProgressBar } from '../../components';

import { useProfileProgress } from '../../hooks';

import { type Props } from './types';

import styles from './styles';
import interestReducer, {
  InterestReducerPayload,
  InterestReducerState,
} from '../../utils/interestReducer';
import { UnregisteredArtist, UserProfile } from '@types';
import { useEffect, useReducer, useState } from 'react';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import {
  useFetchTopArtists,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import Toast from 'react-native-toast-message';
import FastImage from 'react-native-fast-image';
import { SearchArtists, SuggestionContainer } from './components';

import * as AuthSession from 'expo-auth-session';

import Constants from 'expo-constants';
import { useAuthorizeSpotifyMutation } from '@hooks';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const discovery = {
  authorizationEndpoint: 'https://accounts.spotify.com/authorize',
  tokenEndpoint: 'https://accounts.spotify.com/api/token',
};

const ITEMS_MAX_COUNT: number =
  Constants.expoConfig?.extra?.userPlaylistMaxCount;
const spotifyKeys = Constants.expoConfig?.extra?.spotifyKets;

const ArtistPreferencesScreen = ({ navigation }: Props) => {
  console.log('component re render');
  const { mutate: authorizeSpotifyMutation } = useAuthorizeSpotifyMutation({
    onSuccess: (data) => {
      primitiveStorage.set(
        MetaInfoStorageKeys.SpotifyToken,
        data.data.accessToken
      );
    },
  });

  const { data: spotifyArtists } = useFetchTopArtists({});
  console.log(spotifyArtists);
  // AuthSession.startAsync()
  const { clientId } = spotifyKeys;
  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      responseType: AuthSession.ResponseType.Code,
      clientId: clientId,
      scopes: [
        'user-read-currently-playing',
        'user-read-recently-played',
        'user-read-playback-state',
        'user-top-read',
        'user-modify-playback-state',
        'streaming',
        'user-read-email',
        'user-read-private',
      ],
      usePKCE: true,
      redirectUri: 'exp://127.0.0.1:19000/',
    },
    discovery
  );
  useEffect(() => {
    console.log('reached effect');
    if (response?.type === 'success' && request?.codeVerifier) {
      const { code } = response.params;
      authorizeSpotifyMutation({
        authCode: code,
        codeVerifier: request?.codeVerifier,
        // TODO: Change based on platform
        redirectType: 1,
      });
    }
  }, [response, request, authorizeSpotifyMutation]);
  const { top } = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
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
    onSuccess: () => {
      increaseProgress();
      setLoading(false);
      navigation.navigate('MatchPreferencesInit');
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
    setLoading(true);
    dispatch({
      items,
      action: 'REPLACE_ALL',
      callback: updateOnServer,
    });
  };
  const { data: artistList } = useUserDetailsQuery({
    select: (userData) => userData.artists ?? [],
    notifyOnChangeProps: ['data'],
  });

  const addArtist = (item: UnregisteredArtist) => {
    dispatch({ item, action: 'ADD' });
  };

  const removeArtist = (item: UnregisteredArtist) => {
    Keyboard.dismiss();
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
            screenName="artists"
            onAdd={addArtist}
          />
          <Pressable
            style={styles.spotifyContainer}
            onPress={async () => {
              promptAsync();
            }}
          >
            <View style={styles.spotifyTitle}>
              <FastImage
                source={require('@images/common/Spotify.webp')}
                style={styles.spotifyIcon}
              />
              <StyledText>Add via Spotify</StyledText>
            </View>
            <ArrowIcon color={colors.steelBlue} />
          </Pressable>
        </View>
      </View>
      <View style={styles.buttonWrapper}>
        <BaseButton
          isDisabled={loading}
          isLoading={loading}
          label="Continue"
          onPress={() => replaceItemsAndCloseSheet(musicItems)}
        />
      </View>
    </ScreenFrame>
  );
};

export default ArtistPreferencesScreen;
