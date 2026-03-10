import * as AuthSession from 'expo-auth-session';

import { AnalyticsManager, EventEnum } from '@managers';
import type { ArtistItem, ArtistPreferenceRef, Props } from './types';
import {
  InterestReducerPayload,
  InterestReducerState,
} from '@navigation/flows/Onboarding/utils/interestReducer';
import { Keyboard, TouchableWithoutFeedback, View } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import {
  SearchArtists,
  SpotifyContainer,
  SuggestionContainer,
} from './components';
import { Show, StyledText } from '@components';
import {
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useReducer,
  useRef,
} from 'react';
import {
  useAuthorizeSpotifyMutation,
  useFetchInitData,
  useOnboardingStepsCompletion,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';

import Constants from 'expo-constants';
import { QueryKeyGenerator } from '@utils';
import { SearchTermSetterContext } from '@navigation/flows/Onboarding/screens/ArtistPreferences/providers/SearchTermValueContext';
import { SuggestionRef } from './components/SuggestionContainer/types';
import Toast from 'react-native-toast-message';
import { UserProfile } from '@types';
import { interestReducer } from '@navigation/flows/Onboarding/utils';
import styles from './styles';
import { useQueryClient } from '@providers';

const discovery = {
  authorizationEndpoint: 'https://accounts.spotify.com/authorize',
  tokenEndpoint: 'https://accounts.spotify.com/api/token',
};

const ITEMS_MAX_COUNT: number =
  Constants.expoConfig?.extra?.userPlaylistMaxCount;

const ArtistPreferenceForm = forwardRef<ArtistPreferenceRef, Props>(
  ({ onSuccess, flow, handleCountChange, hideHeader = false }, ref) => {
    const setSearchTerm = useContext(SearchTermSetterContext);
    const { data: isSpotifyConnectEnabled } = useFetchInitData({
      select: (data) => data.isSpotifyConnectEnabled,
    });
    const { data: credentials } = useFetchInitData({
      select: (data) => data.credentials,
    });

    const firstCheck = useRef(false);
    const apiCalled = useRef(false);
    const suggestionRef = useRef<SuggestionRef>(null);
    const sendSearchEventRef = useRef(false);
    const { mutate: authorizeSpotifyMutation } = useAuthorizeSpotifyMutation({
      onSuccess: (data) => {
        primitiveStorage.set(
          MetaInfoStorageKeys.SpotifyToken,
          data.data.accessToken ?? ''
        );
      },
    });
    const { getFailedKeysWithValues, storeStepStatusLocally } =
      useOnboardingStepsCompletion();
    // AuthSession.startAsync()
    const [request, response, promptAsync] = AuthSession.useAuthRequest(
      {
        responseType: AuthSession.ResponseType.Code,
        clientId: credentials?.spotifyKeys.clientId ?? '',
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
    const queryClient = useQueryClient();

    const [{ items: musicItems }, dispatch] = useReducer(
      (
        state: InterestReducerState<ArtistItem>,
        payload: InterestReducerPayload<ArtistItem>
      ) => interestReducer<ArtistItem>(state, payload),
      { items: new Map() }
    );

    const onSuccessMutation = useCallback(() => {
      if (onSuccess) {
        onSuccess();
        const artists: {
          externalId: string;
          selectedFrom: 'search' | 'initial' | 'suggestion';
        }[] = [];
        musicItems.forEach((value) => {
          artists.push({
            externalId: value.externalId,
            selectedFrom: value.selectedFrom,
          });
        });
      }
    }, [musicItems, onSuccess]);

    const { mutate } = useUserDetailsMutation({
      onError: (_, __, oldData) => {
        if (oldData?.artists) {
          const list: ArtistItem[] = [];
          oldData.artists.forEach((item) => {
            list.push({ ...item, selectedFrom: 'initial' });
          });
          dispatch({ action: 'RE_INITIALIZE', list });
        }

        Toast.show({
          text1: 'Failed to save artists. Please try again later.',
          type: 'warningToast',
        });
      },
      onSuccess: () => {
        onSuccessMutation();
      },
    });

    const updateOnServer = useCallback(
      (artistsDataMap: Map<string, ArtistItem>) => {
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
        const mutationObj = {
          artists: {
            externalIds: artistIdList,
            externalSource: artistDataSource,
          },
          isOnboarding: true,
        };
        if (flow == 'onboarding') {
          storeStepStatusLocally('artists', {
            artists: {
              externalIds: artistIdList,
              externalSource: artistDataSource,
            },
          });
          mutationObj['onboardingStatus'] = 'ARTISTS';
          Object.assign(mutationObj, getFailedKeysWithValues('artists'));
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

    const replaceItemsAndCloseSheet = useCallback(
      (items: Map<string, ArtistItem>) => {
        dispatch({
          items,
          action: 'REPLACE_ALL',
          callback: updateOnServer,
        });
      },
      [updateOnServer]
    );
    const { data: artistList } = useUserDetailsQuery({
      select: (userData) => userData.artists ?? [],
      notifyOnChangeProps: ['data'],
    });

    const addSearchArtist = (item: ArtistItem) => {
      if (flow === 'onboarding') {
        if (!sendSearchEventRef.current) {
          sendSearchEventRef.current = true;
          AnalyticsManager.logEvent({
            eventType: EventEnum.OnboardingPlaylist,
            eventName: 'Adding from search',
          });
        }
      } else if (flow === 'edit-profile') {
        if (!sendSearchEventRef.current) {
          sendSearchEventRef.current = true;
          AnalyticsManager.logEvent({
            eventType: EventEnum.EditProfilePlaylist,
            eventName: 'Adding from search',
          });
        }
      }
      addArtist(item);
    };

    const addArtist = (item: ArtistItem) => {
      const musicKeysMap = Array.from(musicItems.keys());
      if (musicKeysMap.includes(item.externalId)) {
        Toast.show({
          text1: 'You have already added this artist',
          type: 'warningToast',
        });
      } else {
        dispatch({ item, action: 'ADD' });
        const newMap = new Map(musicItems);
        newMap.set(item.externalId, item);
        handleCountChange(newMap.size, newMap);
      }
    };

    const removeArtist = (item: ArtistItem) => {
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
        onSubmit: () => replaceItemsAndCloseSheet(musicItems),
        getMusicItems: () => {
          return musicItems;
        },
      }),
      [musicItems, replaceItemsAndCloseSheet]
    );

    useEffect(() => {
      if (artistList) {
        const list: ArtistItem[] = [];
        artistList.forEach((item) => {
          list.push({ ...item, selectedFrom: 'initial' });
        });
        if (!firstCheck.current) {
          handleCountChange(
            artistList.length,
            new Map(list.map((i) => [i.externalId, i]))
          );
          firstCheck.current = true;
        }
        // handleCountChange(artistList.length);

        dispatch({ action: 'INITIALIZE', list });
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [artistList]);
    const onScreenPress = () => {
      Keyboard.dismiss();
      if (setSearchTerm) {
        setSearchTerm('');
      }
    };

    return (
      <TouchableWithoutFeedback onPress={onScreenPress}>
        <View style={{ flex: 1, gap: 24, marginTop: 8 }}>
          <Show when={!hideHeader}>
            <View style={styles.headerText}>
              <StyledText style={styles.titleText} variant="h3">
                {flow === 'onboarding'
                  ? `🎵 Add your favourite music artists`
                  : `🎵 Tell ‘em who’s in your playlist`}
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
              onScreenPress={onScreenPress}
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
                screenName="artists"
                onAdd={addArtist}
              />
            </View>
            <Show when={!!isSpotifyConnectEnabled}>
              <SpotifyContainer onPress={() => promptAsync()} />
            </Show>
          </View>
        </View>
      </TouchableWithoutFeedback>
    );
  }
);

export default ArtistPreferenceForm;
