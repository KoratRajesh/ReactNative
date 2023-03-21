import { View } from 'react-native';
import { Image } from 'expo-image';

import { Carousel, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';

const ASPECT_RATIO = 193 / 295;

const BingeListField = ({ data }: Props) => {
  const renderedTiles = data.map((item) => {
    return (
      <View key={item.externalId} style={styles.tileWrapper}>
        <View style={styles.tile}>
          <Image
            contentFit="cover"
            source={item.thumbnailUrl}
            style={styles.image}
          />
        </View>
        <StyledText style={styles.tileName} variant="c1-m">
          {item.name}
        </StyledText>
      </View>
    );
  });

  return (
    <View style={styles.contentWrapper}>
      <StyledText style={styles.title} variant="b1-m">
        My binge list
      </StyledText>
      <Carousel
        hasBullets
        isNested
        aspectRatio={ASPECT_RATIO}
        columnsPerTile={4}
      >
        {renderedTiles}
      </Carousel>
    </View>
  );
};

export default BingeListField;
