import { Dimensions, Pressable } from 'react-native';
import { Image } from 'expo-image';

import { OutlinedText, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import type { Props } from './types';
import { LinearGradient } from 'expo-linear-gradient';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';

const PremiumCard = ({ hasPremium = false, navigateToPricing }: Props) => {
  const { data: config } = useFetchInitData();
  const { data: user } = useUserDetailsQuery();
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
        when={hasPremium || (user?.badges?.length ?? 0) > 0}
        fallback={
          <StyledText style={styles.metaText} variant="b2-m">
            Get the best out of Schmooze with some exclusive features
          </StyledText>
        }
      >
        <Pressable onPress={navigateToPricing}>
          <StyledText
            style={{
              color: colors.tidalGreen,
            }}
          >
            {(user?.badges.length ?? 0) > 0
              ? !config?.isLaunched
                ? 'Your 1-week Schmooze Premium will be active from 21st Aug, 2023'
                : 'Active until 30-Aug-2023'
              : 'Active until 30-Aug-2023'}
          </StyledText>
          {/* <TextButton
            colorScheme="green"
            icon={<ForwardIcon size={dimensions[3]} />}
            label=
          /> */}
        </Pressable>
      </Show>
    </LinearGradient>
  );
};

export default PremiumCard;
