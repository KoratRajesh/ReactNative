import { Image, View } from 'react-native';

import { Carousel, Divider, Show, Stack, StyledText } from '@components';

import { useUserDetailsPartialQuery } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

const ASPECT_RATIO = 193 / 220;

const MemesField = () => {
  const { data: memes = [] } = useUserDetailsPartialQuery({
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
      <Stack gap={dimensions[7]} style={styles.wrapper}>
        <Divider />

        <Stack gap={dimensions[4]}>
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
        </Stack>
      </Stack>
    </Show>
  );
};

export default MemesField;
