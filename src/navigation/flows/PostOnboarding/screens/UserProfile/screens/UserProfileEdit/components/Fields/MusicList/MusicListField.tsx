import {
  forwardRef,
  ReactNode,
  useEffect,
  useImperativeHandle,
  useReducer,
  useRef,
} from 'react';
import { Pressable, View } from 'react-native';
import Constants from 'expo-constants';

import {
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  Show,
  StyledText,
  TileChip,
} from '@components';
import BottomSheetContent from './BottomSheetContent';

import FastImage from 'react-native-fast-image';
import SectionHeader from '../../SectionHeader';

import { useQueryClient, useToast } from '@providers';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import {
  interestReducer,
  InterestReducerPayload,
  InterestReducerState,
} from '../../../utils';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { AddArtistChipProps } from './types';
import type { FieldRef } from '../types';
import type { UnregisteredArtist, UserProfile } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';
import { QueryKeyGenerator } from '@utils';

const ITEMS_MAX_COUNT: number =
  Constants.expoConfig?.extra?.userPlaylistMaxCount;

const MusicListField = forwardRef<FieldRef>((_, ref) => {
  const [{ items: musicItems }, dispatch] = useReducer(
    (
      state: InterestReducerState<UnregisteredArtist>,
      payload: InterestReducerPayload<UnregisteredArtist>
    ) => interestReducer<UnregisteredArtist>(state, payload),
    { items: new Map() }
  );

  const hasData = musicItems.size > 0;
  const sectionSubHeading = `Added ${musicItems.size} of ${ITEMS_MAX_COUNT} artists`;

  const { data: artistList } = useUserDetailsQuery({
    select: (userData) => userData.artists ?? [],
    notifyOnChangeProps: ['data'],
  });
  useEffect(() => {
    if (artistList) {
      dispatch({ action: 'INITIALIZE', list: artistList });
    }
  }, [artistList]);
  const queryClient = useQueryClient();
  const showToast = useToast();
  const { mutate } = useUserDetailsMutation({
    onError: (_, __, oldData) => {
      if (oldData?.artists) {
        dispatch({ action: 'RE_INITIALIZE', list: oldData.artists });
      }

      showToast({
        label: 'Failed to save artists. Please try again later.',
        type: 'warning',
      });
    },
  });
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
    bottomSheetRef.current?.dismiss();
    dispatch({
      items,
      action: 'REPLACE_ALL',
      callback: updateOnServer,
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePlaylist,
      eventName: 'Save Button',
      properties: {
        watchlist: Array.from(items.values())
          .map((item) => item.externalId)
          .join(','),
      },
    });
  };

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const openSheet = () => {
    bottomSheetRef.current?.present();
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'Edit Playlist Button',
    });
  };
  useImperativeHandle(ref, () => ({ onAddField: openSheet }));

  const renderedChips: ReactNode[] = [];
  musicItems.forEach((item) => {
    const removeItem = () => {
      dispatch({
        item,
        action: 'REMOVE',
        callback: updateOnServer,
      });
    };

    renderedChips.push(
      <TileChip
        key={item.externalId}
        imageUrl={item.thumbnailUrl}
        label={item.name}
        icon={
          <Pressable style={{ marginLeft: dimensions[2] }} onPress={removeItem}>
            <CrossIcon color={colors.onyx} size={dimensions[4]} />
          </Pressable>
        }
      />
    );
  });

  const renderedAddArtistChip =
    musicItems.size < ITEMS_MAX_COUNT ? (
      <AddArtistChip onPress={openSheet} />
    ) : null;

  return (
    <>
      <Show when={hasData}>
        <View style={styles.wrapper}>
          <View style={styles.contentWrapper}>
            <SectionHeader
              heading="My playlist"
              subHeading={sectionSubHeading}
            />
            <View style={styles.chipsWrapper}>
              {renderedChips}
              {renderedAddArtistChip}
            </View>
          </View>
        </View>
      </Show>

      <BottomSheet ref={bottomSheetRef}>
        <BottomSheetContent
          initialItems={musicItems}
          maxItemsCount={ITEMS_MAX_COUNT}
          onSave={replaceItemsAndCloseSheet}
        />
      </BottomSheet>
    </>
  );
});

const AddArtistChip = ({ onPress }: AddArtistChipProps) => {
  return (
    <Pressable style={[styles.chip, styles.addChip]} onPress={onPress}>
      <FastImage
        source={require('@assets/images/common/add-button-icon.webp')}
        style={{ height: dimensions[4], width: dimensions[4] }}
      />

      <StyledText style={styles.addChipText} variant="b2-m">
        Add artist
      </StyledText>
    </Pressable>
  );
};

export default MusicListField;
