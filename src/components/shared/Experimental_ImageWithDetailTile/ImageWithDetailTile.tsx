import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';

import { Show, StyledText } from '../../oasis';

import styles from './styles';
import { borderWidths, colors } from '@foundation';

import type { Props, SelectedStyles } from './types';
import { useEffect, useState } from 'react';

const GRADIENT_COLOR = [
  colors._newColors.common.transparent,
  colors._newColors.common.white,
];
const SELECTED_GRADIENT_COLOR = [
  colors._newColors.common.transparent,
  colors._newColors.background.tidalGreen,
];
const SELECTED_CARD_BORDER_WIDTH = borderWidths['normal'];
const selectedWrapperStyles = {
  backgroundColor: colors._newColors.background.tidalGreen,
  borderColor: colors._newColors.greenShades.greenDull1,
  borderWidth: SELECTED_CARD_BORDER_WIDTH,
};
const scrolledToStyles = {
  backgroundColor: colors._newColors.background.tidalGreen,
  borderColor: colors._newColors.semantics.cinnamonRed,
  borderWidth: 2.8,
};

const ImageWithDetailTile = ({
  description,
  imageUrl,
  title,
  isSelected = false,
  scrolledToSeed,
  isNew,
}: Props) => {
  const [selectedStyles, setSelectedStyles] = useState<SelectedStyles>(
    selectedWrapperStyles
  );

  // TODO: Try to see if there can be a better approach to this
  useEffect(() => {
    if (scrolledToSeed) {
      setTimeout(() => {
        setSelectedStyles(scrolledToStyles);
        setTimeout(() => {
          setSelectedStyles(selectedWrapperStyles);
        }, 1600 + 300);
      }, 300);
    }
  }, [scrolledToSeed]);
  //TODO content position
  return (
    <>
      <View style={[styles.wrapper, isSelected ? selectedStyles : null]}>
        <View>
          <FastImage
            resizeMode="cover"
            source={{ uri: imageUrl }}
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
          <StyledText
            style={{ color: colors._newColors.typography.onyx }}
            variant="c1-m"
          >
            {description}
          </StyledText>
        </View>
      </View>
      <Show when={isNew}>
        <View style={{ position: 'absolute', top: -6, right: 16 }}>
          <NewChip />
        </View>
      </Show>
    </>
  );
};
const NewChip = () => {
  return (
    <View style={styles.newChipWrapper}>
      <StyledText
        style={{ color: colors._newColors.common.white }}
        variant="c1-m"
      >
        NEW
      </StyledText>
    </View>
  );
};
export default ImageWithDetailTile;
