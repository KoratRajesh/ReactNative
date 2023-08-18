import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { Show, StyledText } from '@components';

import { useUnfilledSections } from '../../hooks';

import styles from './styles';

import type { ProfileSectionsDataMap, Props, TileProps } from './types';
import { colors, dimensions } from '@foundation';

const SECTION_DATA = {
  PROMPT: {
    imageSource: require('@images/user-profile-edit-screen/prompt.webp'),
    label: 'Prompt',
  },
  SHOWS: {
    imageSource: require('@images/user-profile-edit-screen/tv.webp'),
    label: 'Shows',
  },
  MUSIC: {
    imageSource: require('@images/user-profile-edit-screen/music.webp'),
    label: 'Music',
  },
} satisfies ProfileSectionsDataMap;

const UnfilledSections = ({ pressHandler }: Props) => {
  const { list: unfilledSections } = useUnfilledSections();
  const hasUnfilledSections = unfilledSections.length > 0;
  console.log(unfilledSections);

  const renderedSections = unfilledSections.map((sectionName) => {
    const sectionData = SECTION_DATA[sectionName];

    return (
      <Tile
        key={sectionName}
        imageSource={sectionData.imageSource}
        label={sectionData.label}
        onPress={() => pressHandler(sectionData.label)}
      />
    );
  });

  if (unfilledSections.length % 2) {
    renderedSections.push(<View key="empty-tile" style={styles.tile} />);
  }

  return (
    <Show when={hasUnfilledSections}>
      <View style={styles.wrapper}>
        <View style={styles.contentWrapper}>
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
        contentFit="contain"
        source={imageSource}
        style={styles.tileImage}
      />

      <View style={styles.ctaWrapper}>
        <Image
          contentFit="contain"
          source={require('@assets/images/common/add-button-icon.webp')}
          style={{
            height: dimensions[5],
            aspectRatio: 1,
            width: dimensions[5],
          }}
        />
        <StyledText style={{ color: colors.blueTypo }} variant="b1-m">
          Add {label}
        </StyledText>
      </View>
    </Pressable>
  );
};

export default UnfilledSections;
