import { Dimensions, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { OutlinedText, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import type { Props } from './types';
import { capitalizeFirstLetter } from '@utils';

const MonetizationCard = ({ icon, metaText, title, onPress }: Props) => {
  return (
    <Pressable
      style={[
        styles.cardWrapper,
        {
          backgroundColor: colors.white,
          width: Dimensions.get('window').width * 0.8,
        },
      ]}
      onPress={onPress}
    >
      <FastImage
        source={icon}
        style={{ height: dimensions[13], aspectRatio: 1 }}
      />
      <View style={{ alignItems: 'center', gap: 8 }}>
        <OutlinedText variant="h3-pro">
          {capitalizeFirstLetter(title) + 's'}
        </OutlinedText>
        <StyledText style={styles.metaText} variant="b2-m">
          {metaText}
        </StyledText>
      </View>
    </Pressable>
  );
};

export default MonetizationCard;
