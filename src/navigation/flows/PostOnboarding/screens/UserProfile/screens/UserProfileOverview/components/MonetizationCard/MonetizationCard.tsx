import { Dimensions, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import type { Props } from './types';
import { capitalizeFirstLetter, convertBase100ToHex } from '@utils';

const SHADOW_COLOR = '#82a6bf';
const MonetizationCard = ({ icon, metaText, title, onPress }: Props) => {
  return (
    <Pressable
      style={[
        styles.cardWrapper,
        {
          backgroundColor: colors.paleBlue,
          width: Dimensions.get('window').width * 0.8,
          flexDirection: 'row',
          shadowColor: SHADOW_COLOR + convertBase100ToHex(32),
          shadowRadius: 2,
          shadowOpacity: 1,
          shadowOffset: {
            height: 1,
            width: 1,
          },
        },
      ]}
      onPress={onPress}
    >
      <FastImage
        source={icon}
        style={{ height: dimensions[13], aspectRatio: 1 }}
      />
      <View style={{ flex: 1, gap: 4 }}>
        <StyledText
          variant="h4"
          style={{
            color: colors.vampireBlack,
          }}
        >
          {capitalizeFirstLetter(title) + 's'}
        </StyledText>
        <StyledText style={styles.metaText} variant="b2-m">
          {metaText}
        </StyledText>
      </View>
    </Pressable>
  );
};

export default MonetizationCard;
