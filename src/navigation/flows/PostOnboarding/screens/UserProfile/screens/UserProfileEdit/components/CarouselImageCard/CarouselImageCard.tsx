import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { CrossIcon } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import ImageWithFallback from '@navigation/flows/PostOnboarding/components/WatchlistPreferencesForm/components/ImageWithFallback';

const CarouselImageCard = ({
  resizeMode = 'contain',
  localImageUrl,
  url,
  onRemove,
  type,
}: Props) => {
  const renderedBackground =
    resizeMode === 'contain' ? (
      <FastImage
        source={{ uri: localImageUrl ?? url }}
        style={styles.cardImageBackground}
      />
    ) : null;

  return (
    <View style={styles.card}>
      {renderedBackground}
      <ImageWithFallback
        imagelUrl={url ?? ''}
        resizeMode={resizeMode}
        style={styles.cardImage}
        fallbackImage={
          type === 'BingeList'
            ? require('@images/common/no-image-fount-blue.webp')
            : undefined
        }
      />
      <Pressable style={styles.cardCrossButton} onPress={onRemove}>
        <CrossIcon color={colors.common.white} size={dimensions[3]} />
      </Pressable>
    </View>
  );
};

export default CarouselImageCard;
