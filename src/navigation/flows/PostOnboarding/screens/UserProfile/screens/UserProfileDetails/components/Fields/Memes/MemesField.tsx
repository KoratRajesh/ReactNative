import { Image, View } from 'react-native';
import { Carousel, Divider, Show, StyledText } from '@schmoozedating/oasis';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

const ASPECT_RATIO = 193 / 220;

const MemesField = () => {
  const { data: memes = [] } = useUserDetailsQuery({
    select: (userData) => userData.memes ?? [],
    notifyOnChangeProps: ['data'],
  });

  const hasData = memes.length > 0;

  const renderedImages = memes.map((imageUrl) => {
    return (
      <View key={imageUrl} style={styles.tile}>
        <Image
          blurRadius={50}
          resizeMode="cover"
          source={{ uri: imageUrl }}
          style={[styles.image, styles.coverImage]}
        />
        <Image
          resizeMode="contain"
          source={{ uri: imageUrl }}
          style={styles.image}
        />
      </View>
    );
  });

  return (
    <Show when={hasData}>
      <View style={styles.wrapper}>
        <Divider />

        <View style={styles.contentWrapper}>
          <StyledText style={styles.title} variant="h4">
            My life in memes
          </StyledText>
          <Carousel
            hasBullets
            isNested
            aspectRatio={ASPECT_RATIO}
            columnsPerTile={4}
          >
            {renderedImages}
          </Carousel>
        </View>
      </View>
    </Show>
  );
};

export default MemesField;
