import AnimatedLottieView from 'lottie-react-native';
import { GradientText, ProgressBar, StyledText } from '@components';
import { View } from 'react-native';
import styles from './styles';
import { useRef } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import UnlockedInsightsUsersRow from '../UnlockedInsightsUsersRow';
import { colors } from '@foundation';
import { usePaginatedMemeInsightsQuery } from '@hooks';

const gray = '#414243';

const EmptyPersonalityInsightsView = () => {
  const { data } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const lottieRef = useRef<AnimatedLottieView>(null);
  return (
    <View style={styles.wrapper}>
      <View style={styles.cardWrap}>
        <LinearGradient
          colors={['#138B92', '#064857']}
          locations={[0, 1]}
          style={styles.gradientBg}
        />
        <View style={styles.insideWrapper}>
          <AnimatedLottieView
            ref={lottieRef}
            autoPlay
            loop
            cacheComposition={false}
            source={require('@assets/lottie/personality-insights/pi_without_bg.json')}
            speed={1.5}
            style={styles.piLottie}
          />
          <View style={styles.infoWrap}>
            <GradientText
              gradientColors={['#E1F5A2', '#8DCFA3']}
              style={styles.gradientText}
              variant="h1"
            >
              {`Know your 
              schmooze 
              personality`}
            </GradientText>
            <StyledText style={styles.byAI} variant="b2-mi">
              Your personality is getting built by AI
            </StyledText>
          </View>
          <View style={styles.swipeToUnlockWrap}>
            <StyledText style={styles.swipeToUnlockText} variant="b2">
              Swipe memes consciously to unlock
            </StyledText>
            <ProgressBar
              backgroundColor={gray}
              color={colors.primary.blueShadesBlue_6}
              progress={100 - (data?.pages?.[0]?.remainingSwipeCount ?? 0)}
              variant="sm"
            />
          </View>
        </View>
      </View>
      <View style={styles.userListRaw}>
        <UnlockedInsightsUsersRow variant="black" />
      </View>
    </View>
  );
};

export default EmptyPersonalityInsightsView;
