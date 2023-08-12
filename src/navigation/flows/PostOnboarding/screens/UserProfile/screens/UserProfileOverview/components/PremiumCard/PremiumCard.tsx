import { Dimensions, View } from 'react-native';
import { Image } from 'expo-image';

import {
  ForwardIcon,
  OutlinedText,
  Show,
  StyledText,
  TextButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import type { Props } from './types';
import { LinearGradient } from 'expo-linear-gradient';

const PremiumCard = ({
  hasPremium = false,
  navigateToPricing,
  activeUntil,
}: Props) => {
  return (
    <LinearGradient
      colors={['#0A575C', '#032022']}
      style={[
        styles.cardWrapper,
        {
          backgroundColor: colors.white,
          width: Dimensions.get('window').width * 0.8,
        },
      ]}
    >
      <Image
        source={require('@images/user-profile/PremiumCrown.webp')}
        style={{ height: dimensions[13], aspectRatio: 1 }}
      />

      <OutlinedText variant="h3-pro">Schmooze Premium</OutlinedText>
      <Show
        when={hasPremium}
        fallback={
          <StyledText style={styles.metaText} variant="b2-m">
            Get the best out of Schmooze with some exclusive features
          </StyledText>
        }
      >
        <View>
          <TextButton
            colorScheme="green"
            icon={<ForwardIcon size={dimensions[3]} />}
            label={`Active until ${activeUntil}`}
            onPress={navigateToPricing}
          />
        </View>
      </Show>
    </LinearGradient>
  );
};

export default PremiumCard;
