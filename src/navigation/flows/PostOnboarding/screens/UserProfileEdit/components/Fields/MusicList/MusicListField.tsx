import { ReactNode, useReducer, useRef } from 'react';
import { Image, Pressable } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import Constants from 'expo-constants';

import {
  BidirectionalGapContainer,
  CrossIcon,
  Stack,
  StyledText,
} from '@components';
import BottomSheetContent from './BottomSheetContent';
import PlusIcon from './PlusIcon';
import BottomSheet from '../../BottomSheet';
import SectionHeader from '../../SectionHeader';

import { interestReducer } from '../../../utils';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import { AddArtistChipProps, ArtistChipProps } from './types';
import { UnregisteredArtist } from '@types';

const ITEMS_MAX_COUNT: number =
  Constants.expoConfig?.extra?.userPlaylistMaxCount;

const MusicListField = () => {
  const [{ items: musicItems }, dispatch] = useReducer(
    (state, payload) => interestReducer<UnregisteredArtist>(state, payload),
    { items: new Map() }
  );

  const replaceItemsAndCloseSheet = (
    items: Map<string, UnregisteredArtist>
  ) => {
    bottomSheetRef.current?.dismiss();
    dispatch({ action: 'REPLACE_ALL', items });
  };

  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const openSheet = () => {
    bottomSheetRef.current?.present();
  };

  const renderedChips: ReactNode[] = [];
  musicItems.forEach((item) => {
    const removeItem = () => {
      dispatch({ action: 'REMOVE', item });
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
  const sectionSubHeading = `Added ${musicItems.size} of ${ITEMS_MAX_COUNT} artists`;

  return (
    <>
      <Stack gap={dimensions[4]}>
        <SectionHeader heading="My playlist" subHeading={sectionSubHeading} />
        <BidirectionalGapContainer gap={dimensions[3]}>
          {renderedChips}
          {renderedAddArtistChip}
        </BidirectionalGapContainer>
      </Stack>

      <BottomSheet ref={bottomSheetRef}>
        <BottomSheetContent
          initialItems={musicItems}
          maxItemsCount={ITEMS_MAX_COUNT}
          onSave={replaceItemsAndCloseSheet}
        />
      </BottomSheet>
    </>
  );
};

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
