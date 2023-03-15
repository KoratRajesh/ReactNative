import { View } from 'react-native';
import { Image } from 'expo-image';

import { Carousel, IconButton, StyledText, ThunderBoltIcon } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const PhotoDumpField = ({ data }: Props) => {
  const renderedImages = data.map((imageUrl) => {
    return (
      <View key={imageUrl} style={styles.tile}>
        <Image source={imageUrl} style={styles.image} />
        <View style={styles.iceBreakerWrapper}>
          <IconButton
            colorScheme="yellow"
            icon={<ThunderBoltIcon size={dimensions[3.5]} />}
            size="sm"
          />
        </View>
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
