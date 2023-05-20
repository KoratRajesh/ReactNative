import { View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';

import { StyledText } from '../../oasis';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

const GRADIENT_COLOR = [colors.transparent, '#C8E5F9'];
const SELECTED_GRADIENT_COLOR = [colors.transparent, colors.tidalGreen];

const ImageWithDetailTile = ({
  description,
  imageUrl,
  title,
  isSelected = false,
}: Props) => {
  return (
    <View style={[styles.wrapper, isSelected ? styles.selectedWrapper : null]}>
      <View>
        <Image
          contentFit="cover"
          contentPosition="center"
          source={imageUrl}
          style={[styles.image, isSelected ? styles.selectedImage : {}]}
        />
        <LinearGradient
          colors={isSelected ? SELECTED_GRADIENT_COLOR : GRADIENT_COLOR}
          end={{ x: 1, y: 0.5 }}
          start={{ x: 0, y: 0.5 }}
          style={styles.imageGradient}
        />
      </View>
      <View style={styles.contentWrapper}>
        <StyledText variant="h4">{title}</StyledText>
        <StyledText variant="c1-m">{description}</StyledText>
      </View>
    </View>
  );
};

export default ImageWithDetailTile;
