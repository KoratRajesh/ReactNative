import { GradientText, ProgressBar, StyledText } from '@components';

import AnimatedLottieView from 'lottie-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import UnlockedInsightsUsersRow from '../UnlockedInsightsUsersRow';
import { View } from 'react-native';
import { colors } from '@foundation';
import styles from './styles';
import { usePaginatedMemeInsightsQuery } from '@hooks';
import { useRef } from 'react';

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
            speed={1}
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
            <StyledText style={styles.byAI} variant="b2-i">
              Your personality is getting built by AI
            </StyledText>
          </View>
          <View style={styles.swipeToUnlockWrap}>
            <StyledText style={styles.swipeToUnlockText} variant="b2">
              Swipe memes or talk with riya to unlock insight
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
