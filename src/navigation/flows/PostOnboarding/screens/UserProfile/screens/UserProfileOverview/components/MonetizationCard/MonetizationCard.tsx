import { Dimensions, View } from 'react-native';
import { Image } from 'expo-image';

import { OutlinedText, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import type { Props } from './types';

const MonetizationCard = ({ icon, metaText, title }: Props) => {
  return (
    <View
      style={[
        styles.cardWrapper,
        {
          backgroundColor: colors.white,
          width: Dimensions.get('window').width * 0.8,
        },
      ]}
    >
      <Image source={icon} style={{ height: dimensions[13], aspectRatio: 1 }} />
      <OutlinedText variant="h3-pro">{title}</OutlinedText>
      <StyledText style={styles.metaText} variant="b2-m">
        {metaText}
      </StyledText>
    </View>
  );
};

export default MonetizationCard;
