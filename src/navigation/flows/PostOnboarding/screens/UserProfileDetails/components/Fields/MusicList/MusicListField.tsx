import { Image } from 'react-native';

import {
  BidirectionalGapContainer,
  Divider,
  Show,
  Stack,
  StyledText,
} from '@components';

import { useUserDetailsPartialQuery } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import { ArtistChipProps } from './types';

const MusicListField = () => {
  const { data: artists = [] } = useUserDetailsPartialQuery({
    select: (userData) => userData.artists ?? [],
    notifyOnChangeProps: ['data'],
  });

  const hasData = artists.length > 0;

  const renderedChips = artists.map((artist) => {
    return (
      <ArtistChip
        key={artist.externalId}
        imageUrl={artist.thumbnailUrl}
        name={artist.name}
      />
    );
  });

  return (
    <Show when={hasData}>
      <Stack gap={dimensions[7]} style={styles.wrapper}>
        <Divider />

        <Stack gap={dimensions[3]}>
          <StyledText style={styles.title} variant="h4">
            My playlist
          </StyledText>
          <BidirectionalGapContainer gap={dimensions[3]}>
            {renderedChips}
          </BidirectionalGapContainer>
        </Stack>
      </Stack>
    </Show>
  );
};

const ArtistChip = ({ imageUrl, name }: ArtistChipProps) => {
  return (
    <Stack direction="row" gap={dimensions[2]} style={styles.chip}>
      <Image source={{ uri: imageUrl }} style={styles.chipImage} />
      <StyledText style={styles.chipTitle} variant="b2-m">
        {name}
      </StyledText>
    </Stack>
  );
};

export default MusicListField;
