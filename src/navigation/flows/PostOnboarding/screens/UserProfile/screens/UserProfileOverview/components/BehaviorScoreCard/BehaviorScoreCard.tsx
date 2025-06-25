import { Animated, Easing, Pressable } from 'react-native';
import styles from './styles';
import { Props } from './types';
import AnimatedLottieView from 'lottie-react-native';
import { useEffect, useRef, useState } from 'react';
import { ArrowIcon, Show, StyledText } from '@components';
import { colors } from '@foundation';
import { View } from 'react-native';
import GradientBorderCircle from '../GradientBorderCircle';

const scoreInfo =
  'Rushed swipes detected. swiping too quickly will affect your match quality';

const BehaviorScoreCard = ({ onPress }: Props) => {
  const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
  const [isLottiePlayFinish, setIsLottiePlayFinish] = useState(false);
  const onAnimationFinish = () => {
    setIsLottiePlayFinish(true);
  };
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (isLottiePlayFinish) {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 350,
          easing: Easing.out(Easing.circle),
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 350,
          easing: Easing.out(Easing.circle),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isLottiePlayFinish, opacityAnim, scaleAnim]);

  return (
    <View style={styles.wrapper}>
      <Show
        when={isLottiePlayFinish}
        fallback={
          <AnimatedLottieView
            autoPlay
            cacheComposition={false}
            loop={false}
            source={require('@lottie/behaviour-score/behaviour-score-intro.json')}
            style={styles.lottie}
            onAnimationFinish={onAnimationFinish}
          />
        }
      >
        <AnimatedPressable
          style={[
            styles.infoWrap,
            {
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim,
            },
          ]}
          onPress={onPress}
        >
          <GradientBorderCircle score="64%" />
          <StyledText numberOfLines={2} style={styles.infoText} variant="b2-m">
            {scoreInfo}
          </StyledText>
          <ArrowIcon color={colors.background.tidalGreen} size={16} />
        </AnimatedPressable>
      </Show>
    </View>
  );
};

export default BehaviorScoreCard;
