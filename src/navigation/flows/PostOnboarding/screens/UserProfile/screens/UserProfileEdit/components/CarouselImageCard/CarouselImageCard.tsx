import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';

import { CrossIcon } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';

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
        source={localImageUrl ?? url}
        style={styles.cardImageBackground}
      />
    ) : null;

  return (
    <View style={styles.card}>
      {renderedBackground}

      <Image
        contentFit={resizeMode}
        placeholder={localImageUrl}
        placeholderContentFit={resizeMode}
        source={url}
        style={styles.cardImage}
      />

      <Pressable style={styles.cardCrossButton} onPress={onRemove}>
        <CrossIcon color={colors.white} size={dimensions[3]} />
      </Pressable>
    </View>
  );
};

export default CarouselImageCard;
