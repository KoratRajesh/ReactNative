import { Image, Pressable, View } from 'react-native';

import { StyledText, WavyDivider } from '@components';
import SectionHeader from '../SectionHeader';

import styles from './styles';

import type { Props, SectionData, TileProps } from './types';

const sectionData: SectionData = [
  {
    id: 1,
    imageSource: require('@images/common/memes.webp'),
    label: 'Memes',
  },
  {
    id: 2,
    imageSource: require('@images/user-profile-edit-screen/music.webp'),
    label: 'Music',
  },
  {
    id: 3,
    imageSource: require('@images/user-profile-edit-screen/camera.webp'),
    label: 'Photos',
  },
  {
    id: 4,
    imageSource: require('@images/user-profile-edit-screen/prompt.webp'),
    label: 'Prompt',
  },
  {
    id: 5,
    imageSource: require('@images/user-profile-edit-screen/school.webp'),
    label: 'School',
  },
  {
    id: 6,
    imageSource: require('@images/user-profile-edit-screen/tv.webp'),
    label: 'Shows',
  },
  {
    id: 7,
    imageSource: require('@images/user-profile-edit-screen/work.webp'),
    label: 'Work',
  },
];

const UnfilledSections = ({ pressHandler }: Props) => {
  const renderedSections = sectionData.map((section) => {
    return (
      <Tile
        key={section.id}
        imageSource={section.imageSource}
        label={section.label}
        onPress={() => pressHandler(section.label)}
      />
    );
  });

  if (sectionData.length % 2) {
    renderedSections.push(<View key="empty-tile" style={styles.tile} />);
  }

  return (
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
