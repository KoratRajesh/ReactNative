import { Image, Pressable, View } from 'react-native';

import { Show, StyledText, WavyDivider } from '@components';
import SectionHeader from '../SectionHeader';

import { useUnfilledSectionList } from '../../hooks';

import styles from './styles';

import type { ProfileSectionsDataMap, Props, TileProps } from './types';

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

  const renderedSections = unfilledSections.map((sectionName) => {
    const sectionData = SECTION_DATA[sectionName];

    return (
      <Tile
        key={sectionName}
        imageSource={sectionData.imageSource}
        label={sectionData.label}
        onPress={pressHandlers[sectionName]}
      />
    );
  });

  if (unfilledSections.length % 2) {
    renderedSections.push(<View key="empty-tile" style={styles.tile} />);
  }

  return (
    <Show when={hasUnfilledSections}>
      <View style={styles.wrapper}>
        <WavyDivider />
        <View style={styles.contentWrapper}>
          <SectionHeader
            heading="Profile sections"
            subHeading="Add flavour to your profile"
          />
          <View style={styles.listWrapper}>{renderedSections}</View>
        </View>
      </View>
    </Show>
  );
};

const Tile = ({ label, imageSource, onPress }: TileProps) => {
  return (
    <Pressable style={[styles.tile, styles.nonEmptyTile]} onPress={onPress}>
      <Image
        resizeMode="contain"
        source={imageSource}
        style={styles.tileImage}
      />
      <StyledText variant="b2-m">+ Add {label}</StyledText>
    </Pressable>
  );
};

export default UnfilledSections;
