import { View } from 'react-native';

import { StyledText, ThunderBoltIcon, TileChip } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const MusicListField = ({ data }: Props) => {
  const renderedChips = data.map((artist) => {
    return (
      <TileChip
        key={artist.externalId}
        imageUrl={artist.thumbnailUrl}
        label={artist.name}
        icon={
          <ThunderBoltIcon
            color={colors.black}
            fillColor={colors.comicYellow}
            size={dimensions[4]}
          />
        }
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
