import { Image, Pressable, View } from 'react-native';
import { CrossIcon } from '@schmoozedating/oasis';
import { colors, dimensions } from '@schmoozedating/oasis/foundation';

import { NetworkImage } from '@components';

import styles from './styles';

import { Props } from './types';

const CarouselImageCard = ({
  resizeMode = 'contain',
  localImageUrl,
  url,
  onRemove,
}: Props) => {
  const renderedBackground =
    resizeMode === 'contain' ? (
      <Image
        blurRadius={50}
        source={{ uri: localImageUrl ?? url }}
        style={styles.cardImageBackground}
      />
    ) : null;

  return (
    <View style={styles.card}>
      {renderedBackground}

      <NetworkImage
        resizeMode={resizeMode}
        style={styles.cardImage}
        {...(url ? { source: { uri: url } } : null)}
        {...(localImageUrl
          ? { localFallbackSource: { uri: localImageUrl } }
          : null)}
      />

      <Pressable style={styles.cardCrossButton} onPress={onRemove}>
        <CrossIcon color={colors.white} size={dimensions[3]} />
      </Pressable>
    </View>
  );
};

export default CarouselImageCard;
