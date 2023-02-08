import {
  forwardRef,
  ReactNode,
  useImperativeHandle,
  useReducer,
  useRef,
} from 'react';
import { Image, Pressable } from 'react-native';
import Constants from 'expo-constants';

import {
  BidirectionalGapContainer,
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  Divider,
  Show,
  Stack,
  StyledText,
} from '@components';
import BottomSheetContent from './BottomSheetContent';
import PlusIcon from './PlusIcon';
import SectionHeader from '../../SectionHeader';

import { useToast } from '@providers';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import {
  interestReducer,
  InterestReducerPayload,
  InterestReducerState,
} from '../../../utils';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import { AddArtistChipProps, ArtistChipProps } from './types';
import { FieldRef } from '../types';
import { UnregisteredArtist } from '@types';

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

  useUserDetailsQuery({
    select: (userData) => userData.artists ?? [],
    notifyOnChangeProps: ['data'],
    onSuccess: (artistList) => {
      dispatch({ action: 'INITIALIZE', list: artistList });
    },
  });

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
  };

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const openSheet = () => bottomSheetRef.current?.present();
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
      <ArtistChip
        key={item.externalId}
        name={item.name}
        photoUrl={item.thumbnailUrl}
        onRemove={removeItem}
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
        <Stack gap={dimensions[7]} style={styles.wrapper}>
          <Divider />
          <Stack gap={dimensions[4]}>
            <SectionHeader
              heading="My playlist"
              subHeading={sectionSubHeading}
            />
            <BidirectionalGapContainer gap={dimensions[3]}>
              {renderedChips}
              {renderedAddArtistChip}
            </BidirectionalGapContainer>
          </Stack>
        </Stack>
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

const ArtistChip = ({ name, photoUrl, onRemove }: ArtistChipProps) => {
  return (
    <Stack direction="row" gap={dimensions[2]} style={styles.chip}>
      <Image
        resizeMode="cover"
        source={{ uri: photoUrl }}
        style={styles.chipImage}
      />

      <StyledText style={styles.addChipText} variant="b2-m">
        {name}
      </StyledText>

      <Pressable onPress={onRemove}>
        <CrossIcon color={colors.onyx} size={dimensions[4]} />
      </Pressable>
    </Stack>
  );
};

const AddArtistChip = ({ onPress }: AddArtistChipProps) => {
  return (
    <Pressable onPress={onPress}>
      <Stack
        direction="row"
        gap={dimensions[2]}
        style={{ ...styles.chip, ...styles.addChip }}
      >
        <PlusIcon size={dimensions[4]} />

        <StyledText style={styles.addChipText} variant="b2-m">
          Add artist
        </StyledText>
      </Stack>
    </Pressable>
  );
};

export default MusicListField;
