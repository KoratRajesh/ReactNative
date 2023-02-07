import { Image, View } from 'react-native';

import { Carousel, Divider, Show, Stack, StyledText } from '@components';

import { useUserDetailsPartialQuery } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

const PhotoDumpField = () => {
  const { data: gallery = [] } = useUserDetailsPartialQuery({
    select: (userData) => userData.gallery ?? [],
    notifyOnChangeProps: ['data'],
  });

  const hasData = gallery.length > 0;

  const renderedImages = gallery.map((imageUrl) => {
    return (
      <View key={imageUrl} style={styles.tile}>
        <Image source={{ uri: imageUrl }} style={styles.image} />
      </View>
    );
  });

  return (
    <Show when={hasData}>
      <Stack gap={dimensions[7]} style={styles.wrapper}>
        <Divider />

        <Stack gap={dimensions[4]}>
          <StyledText style={styles.title} variant="h4">
            My photo dump
          </StyledText>
          <Carousel hasBullets isNested columnsPerTile={4}>
            {renderedImages}
          </Carousel>
        </Stack>
      </Stack>
    </Show>
  );
};

export default PhotoDumpField;
