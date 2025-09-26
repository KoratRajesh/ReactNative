import { Pressable, View } from 'react-native';
import styles from './styles';
import { Divider, LockIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { Props } from './types';
import { useRef } from 'react';
import AnimatedLottieView from 'lottie-react-native';
import UnlockedInsightsUsersRow from '../UnlockedInsightsUsersRow';

const SwipeMemesToRevealView = ({ onTapSwipeMemesToReveal }: Props) => {
  const lottieRef = useRef<AnimatedLottieView>(null);
  return (
    <View style={styles.emptyStateWrapper}>
      <View style={styles.emptyStateInsideWrap}>
        <AnimatedLottieView
          ref={lottieRef}
          autoPlay
          loop
          cacheComposition={false}
          source={require('@assets/lottie/personality-insights/pi_without_bg.json')}
          speed={1}
          style={styles.emptyStateLottie}
        />
        <View style={styles.emptyStateInfoWrap}>
          <StyledText style={styles.seeWhat} variant="b2-m">
            See what the Schmooze Personality predictor has for you.
          </StyledText>
          <UnlockedInsightsUsersRow variant="white" />
        </View>
      </View>
      <Divider color={colors.divider.dividerWhiteDiv} />
      <Pressable
        style={styles.swipeToRevelButton}
        onPress={onTapSwipeMemesToReveal}
      >
        <LockIcon color={colors.primary.yaleBlue} size={16} />
        <StyledText style={styles.swipeToRevelText}>
          Swipe memes to reveal
        </StyledText>
      </Pressable>
    </View>
  );
};

export default SwipeMemesToRevealView;
