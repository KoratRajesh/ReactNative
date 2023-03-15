import { View } from 'react-native';
import { Image } from 'expo-image';

import { Carousel, IconButton, StyledText, ThunderBoltIcon } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const ASPECT_RATIO = 193 / 295;

const BingeListField = ({ data }: Props) => {
  const renderedTiles = data.map((item) => {
    return (
      <View key={item.externalId} style={styles.tileWrapper}>
        <View key={item.externalId} style={styles.tile}>
          <Image
            contentFit="cover"
            source={item.thumbnailUrl}
            style={styles.image}
          />
          <View style={styles.iceBreakerWrapper}>
            <IconButton
              colorScheme="yellow"
              icon={<ThunderBoltIcon size={dimensions[3.5]} />}
              size="sm"
            />
          </View>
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
