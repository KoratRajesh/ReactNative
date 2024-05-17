import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import StyledText from '../../StyledText';

import styles from './styles';

import type { Props } from './types';
import { colors } from '@foundation';

const TileChip = ({
  icon,
  imageUrl,
  label,
  variant = 'experimental',
}: Props) => {
  const isExperimental = variant === 'experimental';
  const pendingMatchVariant = variant === 'pending-match';

  const imageBorderStyles = {
    borderColor:
      variant == 'pending-match'
        ? colors._newColors.greenShades.matchRecCard
        : colors._newColors.primary.blueShadesBlue_10,
  };

  return (
    <View
      style={[
        styles.wrapper,
        isExperimental
          ? styles.experimentalWrapper
          : pendingMatchVariant
          ? styles.pendingMatchWrapper
          : null,
      ]}
    >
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
