import * as Haptics from 'expo-haptics';
import { Animated, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { CardFrame, PrimaryButton, ScoreMeter, StyledText } from '@components';
import styles from './styles';
import { useEffect, useRef } from 'react';
import AnimatedLottieView from 'lottie-react-native';
import { useNavigation } from '@react-navigation/native';
import { Props } from './types';
import { PostOnboardingNavigationProp } from '@navigation/flows/PostOnboarding/types';

const duration = 3000;
const ShortcutIntroCard = ({ isFirstCard }: Props) => {
  const progressAnim = useRef(new Animated.Value(100)).current;
  const lottieRef = useRef<AnimatedLottieView>(null);
  const navigation = useNavigation<PostOnboardingNavigationProp>();

  useEffect(() => {
    if (isFirstCard) {
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: duration,
        useNativeDriver: false,
      }).start();
      lottieRef.current?.play();
    } else {
      lottieRef.current?.pause();
    }
    return () => progressAnim.stopAnimation();
  }, [isFirstCard, progressAnim]);

  const onPressCheckOutNow = () => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.IntroProfileRating,
    //   eventName: 'Check your rating',
    // });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    navigation.navigate('UserProfile', {
      screen: 'UserProfileOverview',
      params: { initialCard: 'SUBSCRIPTION' },
    });
  };

  return (
    <CardFrame>
      <FastImage
        source={require('@images/behaviour-score/rating-intro-card-bg.webp')}
        style={styles.bgImage}
      />
      <View style={styles.progressContainer}>
        <Animated.View
          style={[
            styles.progressBar,
            {
              width: progressAnim.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>
      <View style={styles.insideWrapper}>
        <View style={styles.profileWrap}>
          <AnimatedLottieView
            ref={lottieRef}
            loop={isFirstCard}
            source={require('@assets/lottie/behaviour-score/rays-bounce.json')}
            speed={0.4}
            style={styles.lottie}
          />
          <StyledText style={styles.infoText} variant={'h3'}>
            SHORTCUT
          </StyledText>
          <StyledText style={styles.infoText} variant={'h3'}>
            You’ve unlocked this feature, go check them out!
          </StyledText>
        </View>
        <View style={styles.infoWrap}>
          <PrimaryButton
            icon={<ScoreMeter size={18} />}
            label="Check out now"
            size="lg"
            onPress={onPressCheckOutNow}
          />
        </View>
      </View>
    </CardFrame>
  );
};

export default ShortcutIntroCard;
