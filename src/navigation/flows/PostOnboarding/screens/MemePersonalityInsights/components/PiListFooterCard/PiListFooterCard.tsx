import AnimatedLottieView from 'lottie-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Props } from './types';
import { StyledText } from '@components';
import { View } from 'react-native';
// import { colors } from '@foundation';
import styles from './styles';
import { useRef } from 'react';

const gradientInside = ['#051214', '#051317', '#050505'];
const gradientBorder = ['#0A5458', '#042931'];

const PiListFooterCard = ({ isActive }: Props) => {
  const lottieRef = useRef<AnimatedLottieView>(null);

  return (
    <View style={[styles.wrapper, { marginBottom: isActive ? 70 : 0 }]}>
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
                source={require('@assets/lottie/personality-insights/pi_with_bg.json')}
                speed={1.5}
                style={styles.piLottie}
              />
            </View>
            <StyledText style={styles.title} variant="b1">
              To get better schmooze insights, swipe memes consciously
            </StyledText>
          </LinearGradient>
        </LinearGradient>
      </View>

      {/* <View style={styles.shareFeedbackWrap}>
        <StyledText style={styles.yourThoughtText} variant="h4">
          Your thoughts matter
        </StyledText>
        <StyledText style={styles.yourThoughtSubtitleText} variant="b2">
          Are the insights relatable? Let us know what you think
        </StyledText>
        <Pressable
          style={styles.insideShareFeedback}
          onPress={onTapShareFeedback}
        >
          <EditIcon color={colors.background.tidalGreen} size={12} />
          <StyledText style={styles.shareYourFeedbackText} variant="b2-m">
            Share your feedback
          </StyledText>
        </Pressable>
      </View> */}
    </View>
  );
};

export default PiListFooterCard;
