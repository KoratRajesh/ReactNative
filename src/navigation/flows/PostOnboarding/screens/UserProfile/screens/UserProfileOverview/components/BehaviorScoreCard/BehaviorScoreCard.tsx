import { Animated, Easing, Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import AnimatedLottieView from 'lottie-react-native';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowIcon,
  Divider,
  HighlightedText,
  Show,
  StyledText,
} from '@components';
import { colors } from '@foundation';
import GradientBorderCircle from '../GradientBorderCircle';
import { useBehaviourScore } from '@hooks';
import { convertBase100ToHex } from '@utils';
import { getBehaviorScoreData } from '@navigation/helpers/BehaviorScore';

const BehaviorScoreCard = ({
  onPress,
  onFinish,
  notShowLottie = false,
  showIntoText,
  showColorBorder = false,
  showAnimation,
}: Props) => {
  const [isLottiePlayFinish, setIsLottiePlayFinish] = useState(notShowLottie);
  const { data: behaviourScoreData } = useBehaviourScore();
  const onAnimationFinish = () => {
    if (onFinish) onFinish();
    setIsLottiePlayFinish(true);
  };
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const { highlightedWords, title } = getBehaviorScoreData(behaviourScoreData);

  useEffect(() => {
    if (showAnimation) {
      scaleAnim.setValue(0.8);
      opacityAnim.setValue(0);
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
  }, [isLottiePlayFinish, opacityAnim, scaleAnim, showAnimation]);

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
    <Pressable
      style={[
        styles.wrapper,
        { borderWidth: isLottiePlayFinish && showColorBorder ? 0.8 : 0 },
      ]}
      onPress={onPress}
    >
      <View style={styles.headerWrap}>
        <StyledText
          variant="b2-m"
          style={{
            color: showColorBorder
              ? colors.background.tidalGreen
              : colors.typography.blueDisabled_2,
          }}
        >
          PROFILE RATING
        </StyledText>
        <Divider color={colors.common.white + convertBase100ToHex(12)} />
      </View>
      <View style={styles.contentWrap}>
        <Show
          when={isLottiePlayFinish}
          fallback={
            <AnimatedLottieView
              autoPlay
              cacheComposition={false}
              loop={false}
              source={require('@lottie/behaviour-score/calculating-score.json')}
              style={styles.lottie}
              onAnimationFinish={onAnimationFinish}
            />
          }
        >
          <Animated.View
            style={[
              styles.infoWrap,
              {
                transform: [{ scale: scaleAnim }],
                opacity: opacityAnim,
              },
            ]}
          >
            <Show
              when={!showIntoText}
              fallback={
                <StyledText style={styles.introText} variant="b2-m">
                  Introducing profile rating! See how your profile is
                  performing.
                </StyledText>
              }
            >
              <GradientBorderCircle
                score={
                  behaviourScoreData?.userBehaviourScore.toString() || '0' + '%'
                }
              />
              <HighlightedText
                color={colors.primary.blueShadesBlue_4}
                colorVariant="b2-m"
                coloredWords={highlightedWords}
                normalColor={colors.background.white}
                numberOfLines={2}
                style={styles.infoText}
                text={title}
                variant="b2-m"
              />
              <ArrowIcon color={colors.background.tidalGreen} size={16} />
            </Show>
          </Animated.View>
        </Show>
      </View>
    </Pressable>
  );
};

export default BehaviorScoreCard;
