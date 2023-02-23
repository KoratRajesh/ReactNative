import { View } from 'react-native';
import { Image } from 'expo-image';

import { Show, StyledText, WavyDivider } from '@components';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

import type { ArtistChipProps } from './types';

const MusicListField = () => {
  const { data: artists = [] } = useUserDetailsQuery({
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
      <View style={styles.wrapper}>
        <WavyDivider />

        <View style={styles.contentWrapper}>
          <StyledText style={styles.title} variant="h4">
            My playlist
          </StyledText>
          <View style={styles.chipsWrapper}>{renderedChips}</View>
        </View>
      </View>
    </Show>
  );
};

const ArtistChip = ({ imageUrl, name }: ArtistChipProps) => {
  return (
    <View style={styles.chip}>
      <Image source={imageUrl} style={styles.chipImage} />
      <StyledText style={styles.chipTitle} variant="b2-m">
        {name}
      </StyledText>
    </View>
  );
};

export default MusicListField;
