import { Animated, Easing, Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import AnimatedLottieView from 'lottie-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowIcon, Divider, Show, StyledText } from '@components';
import { colors } from '@foundation';
import GradientBorderCircle from '../GradientBorderCircle';
import { useBehaviourScore, useUserDetailsQuery } from '@hooks';
import { getInfotext } from '@navigation/helpers/BehaviorScore';
import { convertBase100ToHex, getAge } from '@utils';
import { getInfoTextArray } from '@navigation/flows/PostOnboarding/screens/BehaviorScore/components/ScoreCheckListTile/ScoreCheckListTile';
import { RecentImpactsResponse } from '@api/v2/users/behaviourScore/types';

const BehaviorScoreCard = ({
  onPress,
  onFinish,
  notShowLottie = false,
  showIntoText,
  showColorBorder = false,
  showAnimation,
}: Props) => {
  const { data: userData } = useUserDetailsQuery();
  const { data } = useUserDetailsQuery({
    select: (data) => ({
      matchWithMaxAge: data.matchWithMaxAge,
      matchWithMinAge: data.matchWithMinAge,
    }),
  });
  const age = (userData ? getAge(userData?.dob) : 0) ?? 0;
  const [isLottiePlayFinish, setIsLottiePlayFinish] = useState(notShowLottie);
  const { data: behaviourScoreData } = useBehaviourScore();
  const onAnimationFinish = () => {
    if (onFinish) onFinish();
    setIsLottiePlayFinish(true);
  };
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const getScoreInfo = useCallback(() => {
    if (
      behaviourScoreData?.recentImpacts?.length &&
      behaviourScoreData?.recentImpacts?.length > 0
    ) {
      const impacts = behaviourScoreData?.recentImpacts;
      const negativeImpacts = impacts?.filter(
        (impact: RecentImpactsResponse) =>
          impact.checklistState?.toLowerCase() != 'good'
      );
      let impact = impacts[0];
      if (negativeImpacts?.length) {
        impact = negativeImpacts[0];
      }
      return getInfotext(
        impact?.event,
        impact?.checklistState,
        age,
        data?.matchWithMinAge || 0,
        data?.matchWithMaxAge || 0,
        behaviourScoreData?.sectionWiseScores
      );
    }
    return '';
  }, [
    age,
    behaviourScoreData?.recentImpacts,
    behaviourScoreData?.sectionWiseScores,
    data?.matchWithMaxAge,
    data?.matchWithMinAge,
  ]);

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
  const text = getScoreInfo();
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
              {Array.isArray(text) ? (
                getInfoTextArray(text, 2, colors.common.white)
              ) : (
                <StyledText
                  numberOfLines={2}
                  style={styles.infoText}
                  variant="b2-m"
                >
                  {text || 'Your Behaviour Score'}
                </StyledText>
              )}
              <ArrowIcon color={colors.background.tidalGreen} size={16} />
            </Show>
          </Animated.View>
        </Show>
      </View>
    </Pressable>
  );
};

export default BehaviorScoreCard;
