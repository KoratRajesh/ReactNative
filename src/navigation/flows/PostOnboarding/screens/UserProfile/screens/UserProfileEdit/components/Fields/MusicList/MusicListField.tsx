import {
  forwardRef,
  ReactNode,
  useEffect,
  useImperativeHandle,
  useReducer,
} from 'react';
import { FlatList, Pressable, View } from 'react-native';
import Constants from 'expo-constants';

import { Divider, Show, StyledText } from '@components';

import { useQueryClient } from '@providers';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import {
  interestReducer,
  InterestReducerPayload,
  InterestReducerState,
} from '../../../utils';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';
import type { FieldRef } from '../types';
import type { UnregisteredArtist, UserProfile } from '@types';

import { QueryKeyGenerator } from '@utils';
import Toast from 'react-native-toast-message';
import CarouselImageCard from '../../CarouselImageCard';
import CarouselAddCard from '../../CarouselAddCard';

const ITEMS_MAX_COUNT: number =
  Constants.expoConfig?.extra?.userPlaylistMaxCount;
const ITEM_NAME_CHAR_LIMIT = 25;

const MusicListField = forwardRef<FieldRef, Props>(
  ({ navigateToEditArtistPreferences }, ref) => {
    const [{ items: musicItems }, dispatch] = useReducer(
      (
        state: InterestReducerState<UnregisteredArtist>,
        payload: InterestReducerPayload<UnregisteredArtist>
      ) => interestReducer<UnregisteredArtist>(state, payload),
      { items: new Map() }
    );

    const hasData = musicItems.size > 0;
    const sectionSubHeading = `Added ${musicItems.size}/${ITEMS_MAX_COUNT}`;

    const { data: watchList } = useUserDetailsQuery({
      select: (userData) => userData.watchlist ?? [],
      notifyOnChangeProps: ['data'],
    });
    const { data: artistList } = useUserDetailsQuery({
      select: (userData) => userData.artists ?? [],
      notifyOnChangeProps: ['data'],
    });
    useEffect(() => {
      if (artistList) {
        dispatch({ action: 'RE_INITIALIZE', list: artistList });
      }
    }, [artistList]);
    const queryClient = useQueryClient();
    const { mutate } = useUserDetailsMutation({
      onError: (_, __, oldData) => {
        if (oldData?.artists) {
          dispatch({ action: 'RE_INITIALIZE', list: oldData.artists });
        }

        Toast.show({
          text1: 'Failed to save artists. Please try again later.',
          type: 'warningToast',
        });
      },
    });
    const updateOnServer = (
      artistsDataMap: Map<string, UnregisteredArtist>
    ) => {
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

    const editPreferences = () => {
      navigateToEditArtistPreferences();
    };
    useImperativeHandle(ref, () => ({ onAddField: editPreferences }));

    const removeItem = (item: UnregisteredArtist) => {
      dispatch({
        item,
        action: 'REMOVE',
        callback: updateOnServer,
      });
    };

    const renderedTiles: ReactNode[] = [];
    musicItems.forEach((item) => {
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
              onRemove={() => removeItem(item)}
            />
          </View>
          <StyledText style={styles.carouselContentCardName} variant="b2-m">
            {name}
          </StyledText>
        </View>
      );
    });

    const emptyCardsCount = Math.max(0, ITEMS_MAX_COUNT - musicItems.size);
    const emptyCards = Array.from({ length: emptyCardsCount }, (_, index) => (
      <Pressable
        key={`empty-card-${index}`}
        style={styles.carouselAddCardWrapper}
      >
        <CarouselAddCard onPress={editPreferences} />
      </Pressable>
    ));
    const renderedChildren: ReactNode[] = [...emptyCards, ...renderedTiles];

    return (
      <Show when={hasData}>
        <>
          <View style={styles.contentWrapper}>
            <View style={styles.headerWrapper}>
              <StyledText style={styles.titleText} variant="h4">
                My playlist
              </StyledText>
              <StyledText style={styles.infoText} variant="b2-m">
                {sectionSubHeading}
              </StyledText>
            </View>
            <View style={styles.itemsWrapper}>
              <FlatList
                horizontal
                contentContainerStyle={styles.listContent}
                decelerationRate="fast"
                showsHorizontalScrollIndicator={false}
                data={
                  renderedChildren
                    ? renderedChildren.map((_, index) => index)
                    : []
                }
                renderItem={({ item: index }) => (
                  <View
                    style={
                      index === ITEMS_MAX_COUNT - 1 ? { marginRight: 8 } : null
                    }
                  >
                    {renderedChildren[index]}
                  </View>
                )}
              />
            </View>
          </View>
          <Show when={watchList ? watchList?.length <= 0 : true}>
            <Divider color={colors.divider.dividerBlueDiv} />
          </Show>
        </>
      </Show>
    );
  }
);

export default MusicListField;
