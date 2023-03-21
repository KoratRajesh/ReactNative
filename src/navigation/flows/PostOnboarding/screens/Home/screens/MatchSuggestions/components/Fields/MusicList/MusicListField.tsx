import { View } from 'react-native';

import { StyledText, TileChip } from '@components';

import styles from './styles';

import type { Props } from './types';

const MusicListField = ({ data }: Props) => {
  const renderedChips = data.map((artist) => {
    return (
      <TileChip
        key={artist.externalId}
        imageUrl={artist.thumbnailUrl}
        label={artist.name}
      />
    );
  });

  return (
    <View style={styles.contentWrapper}>
      <StyledText style={styles.title} variant="b1-m">
        My playlist
      </StyledText>
      <View style={styles.chipsWrapper}>{renderedChips}</View>
    </View>
  );
};

export default MusicListField;
