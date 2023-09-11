import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { Carousel, Show, StyledText, WavyDivider } from '@components';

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
        <FastImage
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
        <WavyDivider />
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
