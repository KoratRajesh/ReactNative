import { memo, useRef } from 'react';
import AnimatedLottieView from 'lottie-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StyledText } from '@components';
import { View } from 'react-native';
import styles from './styles';

const gradientInside = ['#051214', '#051317', '#050505'] as const;
const gradientBorder = ['#0A5458', '#042931'] as const;

const PiListFooterCard = memo(() => {
  const lottieRef = useRef<AnimatedLottieView>(null);

  return (
    <View style={styles.wrapper}>
      <View style={styles.emptyDataWrapper}>
        <LinearGradient
          colors={gradientBorder}
          locations={[0, 1]}
          style={styles.emptyListAnimation}
        >
          <LinearGradient colors={gradientInside} style={styles.insideGradient}>
            <View style={styles.piLottieWrap}>
              <AnimatedLottieView
                ref={lottieRef}
                autoPlay
                loop
                cacheComposition={false}
                source={require('@assets/lottie/personality-insights/pi_with_bg_dark.json')}
                speed={1}
                style={styles.piLottie}
              />
            </View>
            <StyledText style={styles.title} variant="b1">
              To get better insights, try swiping memes mindfully or talking to
              Riya.
            </StyledText>
          </LinearGradient>
        </LinearGradient>
      </View>
    </View>
  );
});

export default PiListFooterCard;
