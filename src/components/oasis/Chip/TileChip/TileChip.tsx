import { View } from 'react-native';
import { Image } from 'expo-image';

import StyledText from '../../StyledText';

import styles from './styles';

import type { Props } from './types';
import { colors } from '@foundation';

const TileChip = ({ icon, imageUrl, label, variant = 'v1' }: Props) => {
  const isExperimental = variant === 'experimental';

  return (
    <View
      style={[
        styles.wrapper,
        isExperimental
          ? styles.experimentalWrapper
          : { backgroundColor: colors.darkGreen },
      ]}
    >
      <View style={styles.contentWrapper}>
        <Image
          source={imageUrl}
          style={[
            styles.chipImage,
            isExperimental ? styles.experimentalChipImage : {},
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
