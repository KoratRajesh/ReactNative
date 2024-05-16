import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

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
      <FastImage
        //blurRadius={50}
        source={{ uri: localImageUrl ?? url }}
        style={styles.cardImageBackground}
      />
    ) : null;

  return (
    <View style={styles.card}>
      {renderedBackground}

      <FastImage
        resizeMode={resizeMode}
        // placeholder={localImageUrl}
        // placeholderContentFit={resizeMode}
        source={{ uri: url }}
        style={styles.cardImage}
      />

      <Pressable style={styles.cardCrossButton} onPress={onRemove}>
        <CrossIcon
          color={colors._newColors.common.white}
          size={dimensions[4]}
        />
      </Pressable>
    </View>
  );
};

export default CarouselImageCard;
