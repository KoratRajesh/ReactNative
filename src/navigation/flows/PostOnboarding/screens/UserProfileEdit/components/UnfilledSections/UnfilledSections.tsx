import { ReactNode } from 'react';
import { Image, Pressable, View } from 'react-native';

import { Divider, Show, Stack, StyledText } from '@components';
import SectionHeader from '../SectionHeader';

import { useUnfilledSectionList } from '../../hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import { ProfileSectionsDataMap, Props, TileProps } from './types';

const SECTION_DATA = {
  MEMES: {
    imageSource: require('@images/user-profile-edit-screen/memes.webp'),
    label: 'Memes',
  },
  MUSIC: {
    imageSource: require('@images/user-profile-edit-screen/music.webp'),
    label: 'Music',
  },
  PHOTOS: {
    imageSource: require('@images/user-profile-edit-screen/camera.webp'),
    label: 'Photos',
  },
  PROMPT: {
    imageSource: require('@images/user-profile-edit-screen/prompt.webp'),
    label: 'Prompt',
  },
  SCHOOL: {
    imageSource: require('@images/user-profile-edit-screen/school.webp'),
    label: 'School',
  },
  WATCHLIST: {
    imageSource: require('@images/user-profile-edit-screen/tv.webp'),
    label: 'Shows',
  },
  WORK: {
    imageSource: require('@images/user-profile-edit-screen/work.webp'),
    label: 'Work',
  },
} satisfies ProfileSectionsDataMap;

const UnfilledSections = ({ pressHandlers }: Props) => {
  const { list: unfilledSections } = useUnfilledSectionList();
  const hasUnfilledSections = unfilledSections.length > 0;

  const renderedSections: ReactNode[] = [];
  for (let index = 0; index < unfilledSections.length; index += 2) {
    const rowFirstItemName = unfilledSections[index];
    const rowSecondItemName =
      index + 1 === unfilledSections.length
        ? null
        : unfilledSections[index + 1];

    const firstItemData = SECTION_DATA[rowFirstItemName];
    const secondItemData = rowSecondItemName
      ? SECTION_DATA[rowSecondItemName]
      : null;

    const renderedRow = (
      <Stack key={firstItemData.label} direction="row" gap={dimensions[3]}>
        <Tile
          imageSource={firstItemData.imageSource}
          label={firstItemData.label}
          onPress={pressHandlers[rowFirstItemName]}
        />
        <Show fallback={<EmptyTile />} when={!!secondItemData}>
          <Tile
            imageSource={secondItemData?.imageSource}
            label={secondItemData?.label ?? ''}
            onPress={pressHandlers[rowSecondItemName!]}
          />
        </Show>
      </Stack>
    );

    renderedSections.push(renderedRow);
  }

  return (
    <Show when={hasUnfilledSections}>
      <Stack gap={dimensions[7]}>
        <Divider />
        <Stack gap={dimensions[4]}>
          <SectionHeader
            heading="Profile sections"
            subHeading="Add flavour to your profile"
          />
          <Stack gap={dimensions[4]}>{renderedSections}</Stack>
        </Stack>
      </Stack>
    </Show>
  );
};

const Tile = ({ label, imageSource, onPress }: TileProps) => {
  return (
    <Pressable style={[styles.tile, styles.nonEmptyTile]} onPress={onPress}>
      <Stack gap={dimensions[2]} style={styles.tileContentWrapper}>
        <Image
          resizeMode="contain"
          source={imageSource}
          style={styles.tileImage}
        />
        <StyledText variant="b2-m">+ Add {label}</StyledText>
      </Stack>
    </Pressable>
  );
};

const EmptyTile = () => {
  return <View style={styles.tile} />;
};

export default UnfilledSections;
