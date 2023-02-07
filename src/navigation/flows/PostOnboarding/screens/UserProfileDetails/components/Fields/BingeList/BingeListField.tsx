import { Image, View } from 'react-native';

import { Carousel, Divider, Show, Stack, StyledText } from '@components';

import { useUserDetailsPartialQuery } from '@hooks';

import styles from './styles';
import { dimensions } from '@foundation';

const ASPECT_RATIO = 193 / 295;

const BingeListField = () => {
  const { data: watchlist = [] } = useUserDetailsPartialQuery({
    select: (userData) => userData.watchlist ?? [],
    notifyOnChangeProps: ['data'],
  });

  const hasData = watchlist.length > 0;

  const renderedTiles = watchlist.map((item) => {
    return (
      <Stack
        key={item.externalId}
        gap={dimensions[3]}
        style={styles.tileWrapper}
      >
        <View key={item.externalId} style={styles.tile}>
          <Image
            resizeMode="cover"
            source={{ uri: item.thumbnailUrl }}
            style={styles.image}
          />
        </View>
        <StyledText style={styles.tileName} variant="b2-m">
          {item.name}
        </StyledText>
      </Stack>
    );
  });

  return (
    <Show when={hasData}>
      <Stack gap={dimensions[7]} style={styles.wrapper}>
        <Divider />

        <Stack gap={dimensions[4]}>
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
        </Stack>
      </Stack>
    </Show>
  );
};

export default BingeListField;
