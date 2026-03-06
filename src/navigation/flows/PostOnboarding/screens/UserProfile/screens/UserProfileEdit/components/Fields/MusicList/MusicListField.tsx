import { forwardRef, useEffect, useImperativeHandle, useReducer } from 'react';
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
const ITEM_NAME_CHAR_LIMIT = 20;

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

    type MusicListItem =
      | { kind: 'tile'; id: string; item: UnregisteredArtist }
      | { kind: 'empty'; id: string };

    const tileItems: MusicListItem[] = Array.from(musicItems.values()).map(
      (item) => ({ kind: 'tile', id: `tile-${item.externalId}`, item })
    );
    const emptyItems: MusicListItem[] = Array.from(
      { length: Math.max(0, ITEMS_MAX_COUNT - musicItems.size) },
      (_, i) => ({ kind: 'empty', id: `empty-${i}` })
    );
    const listData: MusicListItem[] = [...tileItems, ...emptyItems];

    const renderMusicListCards = ({
      item,
      index,
    }: {
      item: MusicListItem;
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
                  type="MusicList"
                  url={item.item.thumbnailUrl}
                  onRemove={() => removeItem(item.item)}
                />
              </View>
              <StyledText style={styles.carouselContentCardName} variant="c1">
                {item.item.name.length <= ITEM_NAME_CHAR_LIMIT
                  ? item.item.name
                  : `${item.item.name.substring(0, ITEM_NAME_CHAR_LIMIT)}...`}
              </StyledText>
            </View>
          ) : (
            <Pressable style={styles.carouselAddCardWrapper}>
              <CarouselAddCard onPress={editPreferences} />
            </Pressable>
          )}
        </View>
      );
    };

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
                data={listData}
                decelerationRate="fast"
                keyExtractor={(item) => item.id}
                renderItem={renderMusicListCards}
                showsHorizontalScrollIndicator={false}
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
