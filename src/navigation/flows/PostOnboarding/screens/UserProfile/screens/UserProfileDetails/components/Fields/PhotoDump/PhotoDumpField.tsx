import { Image, View } from 'react-native';
import { Carousel, Divider, Show, StyledText } from '@schmoozedating/oasis';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

const PhotoDumpField = () => {
  const { data: gallery = [] } = useUserDetailsQuery({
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
      <View style={styles.wrapper}>
        <Divider />
        <View style={styles.contentWrapper}>
          <StyledText style={styles.title} variant="h4">
            My photo dump
          </StyledText>
          <Carousel hasBullets isNested columnsPerTile={4}>
            {renderedImages}
          </Carousel>
        </View>
      </View>
    </Show>
  );
};

export default PhotoDumpField;
