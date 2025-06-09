import { View, ViewStyle } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import StyledText from '../../StyledText';

import styles from './styles';

import type { Props } from './types';
import { colors } from '@foundation';
import { useMemo } from 'react';

const TileChip = ({
  icon,
  imageUrl,
  label,
  variant = 'experimental',
  background = 'blue',
}: Props) => {
  const isExperimental = variant === 'experimental';

  const imageBorderStyles = {
    borderColor:
      variant == 'pending-match'
        ? colors.greenShades.matchRecCard
        : colors.primary.blueShadesBlue_10,
  };
  const backgroundStyles: ViewStyle = useMemo(() => {
    if (variant === 'pending-match') {
      return { backgroundColor: colors.greenShades.gShadesGreen_8 };
    }
    return {
      backgroundColor:
        background === 'white'
          ? colors.primary.blueShadesBlue_10
          : colors.common.white,
    };
  }, [background, variant]);

  return (
    <View style={[styles.wrapper, backgroundStyles]}>
      <View style={styles.contentWrapper}>
        <FastImage
          source={{ uri: imageUrl ?? '' }}
          style={[
            styles.chipImage,
            isExperimental ? styles.experimentalChipImage : {},
            imageBorderStyles,
          ]}
        />
        <StyledText style={styles.chipTitle} variant="b2-m">
          {label}
        </StyledText>
      </View>
      {icon}
    </View>
  );
};

export default TileChip;
