import { View } from 'react-native';
import { Show, StyledText } from '@components';
import { useUnfilledSections } from '../../hooks';
import styles from './styles';
import type { ProfileSectionsDataMap, Props } from './types';
import { BasicEmptyDataTile } from '../BasicEmptyDataTile';

const SECTION_DATA = {
  SHOWS: {
    imageSource: require('@assets/images/common/tvseries.webp'),
    label: 'Add Movies',
    field: 'Shows',
  },
  MUSIC: {
    imageSource: require('@assets/images/common/artist.webp'),
    label: 'Add Playlist',
    field: 'Music',
  },
} satisfies ProfileSectionsDataMap;

const UnfilledSections = ({ pressHandler }: Props) => {
  const { list: unfilledSections } = useUnfilledSections();
  const hasUnfilledSections = unfilledSections.length > 0;

  const renderedSections = unfilledSections.map((sectionName) => {
    const sectionData = SECTION_DATA[sectionName];
    return (
      <BasicEmptyDataTile
        key={sectionName}
        imageSource={sectionData.imageSource}
        title={sectionData.label}
        onPress={() => pressHandler(sectionData.field)}
      />
    );
  });

  return (
    <Show when={hasUnfilledSections}>
      <View style={styles.wrapper}>
        <Show when={hasUnfilledSections}>
          <View style={styles.headerWrapper}>
            <StyledText variant="h3">Flaunt your taste</StyledText>
            <StyledText style={styles.subtitleText} variant="b2-m">
              Favourite music artists, movies, and tv shows
            </StyledText>
          </View>
        </Show>
        <View style={styles.listWrapper}>{renderedSections}</View>
      </View>
    </Show>
  );
};

export default UnfilledSections;
