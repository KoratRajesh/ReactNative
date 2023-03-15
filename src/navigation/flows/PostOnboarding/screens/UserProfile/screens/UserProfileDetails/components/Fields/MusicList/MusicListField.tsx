import { View } from 'react-native';

import { Show, StyledText, TileChip, WavyDivider } from '@components';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

const MusicListField = () => {
  const { data: artists = [] } = useUserDetailsQuery({
    select: (userData) => userData.artists ?? [],
    notifyOnChangeProps: ['data'],
  });

  const hasData = artists.length > 0;

  const renderedChips = artists.map((artist) => {
    return (
      <TileChip
        key={artist.externalId}
        imageUrl={artist.thumbnailUrl}
        label={artist.name}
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

export default MusicListField;
