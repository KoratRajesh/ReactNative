import { View } from 'react-native';
import { Image } from 'expo-image';

import { Carousel, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';

const PhotoDumpField = ({ data }: Props) => {
  const renderedImages = data.map((imageUrl) => {
    return (
      <View key={imageUrl} style={styles.tile}>
        <Image source={imageUrl} style={styles.image} />
      </View>
    );
  });

  return (
    <View style={styles.contentWrapper}>
      <StyledText style={styles.title} variant="b1-m">
        My photo dump
      </StyledText>
      <Carousel hasBullets isNested columnsPerTile={4}>
        {renderedImages}
      </Carousel>
    </View>
  );
};

export default PhotoDumpField;
