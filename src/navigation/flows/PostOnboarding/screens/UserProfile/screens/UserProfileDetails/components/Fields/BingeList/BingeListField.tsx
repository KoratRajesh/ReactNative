import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { Carousel, Show, StyledText, WavyDivider } from '@components';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

const ASPECT_RATIO = 193 / 295;

const BingeListField = () => {
  const { data: watchlist = [] } = useUserDetailsQuery({
    select: (userData) => userData.watchlist ?? [],
    notifyOnChangeProps: ['data'],
  });

  const hasData = watchlist.length > 0;

  const renderedTiles = watchlist.map((item) => {
    return (
      <View key={item.externalId} style={styles.tileWrapper}>
        <View key={item.externalId} style={styles.tile}>
          <FastImage
            resizeMode="cover"
            source={{ uri: item.thumbnailUrl }}
            style={styles.image}
          />
        </View>
        <StyledText style={styles.tileName} variant="b2-m">
          {item.name}
        </StyledText>
      </View>
    );
  });

  return (
    <Show when={hasData}>
      <View style={styles.wrapper}>
        <WavyDivider />

        <View style={styles.contentWrapper}>
          <StyledText style={styles.title} variant="h4">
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
      </View>
    </Show>
  );
};

export default BingeListField;
