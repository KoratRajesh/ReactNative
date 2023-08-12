import { View, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { StyledText } from '@components';
import { colors } from '@foundation';
import styles from './styles';
import type { Props } from './types';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useInviteSwipeContent } from '@hooks';

const ComingSoonModal = ({ onClose }: Props) => {
  const { data: launchesIn } = useInviteSwipeContent({
    select: (data) => data.lastStatus.launches_in,
  });
  const AnimatedView = Animated.createAnimatedComponent(View);
  return (
    <View style={styles.modalWrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />

      <AnimatedView
        entering={FadeInDown.springify()}
        style={styles.comingSoonCard}
      >
        <View style={styles.comingSoonCardHeader}>
          <Image
            source={require('@images/user-profile/clock-circle.webp')}
            style={styles.clock}
          />
          <StyledText style={{ color: colors.steelBlue }} variant="h3">
            Coming Soon
          </StyledText>
        </View>
        <StyledText
          style={{ textAlign: 'center', color: colors.onyxBlue }}
          variant="b1-m"
        >
          {`Complete your profile to earn `}
          <StyledText
            style={{
              textAlign: 'center',
              color: colors.vampireBlack,
              fontWeight: 'bold',
            }}
          >
            {`1 week schmooze premium `}
          </StyledText>
          {`& early user badge to flaunt`}
        </StyledText>
        <View style={styles.cardFooter}>
          <StyledText variant="b2-m">
            Schmooze officially launching in{' '}
            <StyledText style={{ color: colors.steelBlue }} variant="b2-m">
              {launchesIn} days
            </StyledText>
          </StyledText>
        </View>
      </AnimatedView>
    </View>
  );
};

export default ComingSoonModal;
