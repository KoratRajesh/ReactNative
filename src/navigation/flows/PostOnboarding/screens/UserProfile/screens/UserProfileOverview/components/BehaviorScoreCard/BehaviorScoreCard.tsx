import { Animated, Easing, Pressable } from 'react-native';
import styles from './styles';
import { Props } from './types';
import AnimatedLottieView from 'lottie-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowIcon, Show, StyledText } from '@components';
import { colors } from '@foundation';
import GradientBorderCircle from '../GradientBorderCircle';
import { useBehaviourScore, useUserDetailsQuery } from '@hooks';
import { getInfotext } from '@navigation/helpers/BehaviorScore';
import { getAge } from '@utils';
import { getInfoTextArray } from '@navigation/flows/PostOnboarding/screens/BehaviorScore/components/ScoreCheckListTile/ScoreCheckListTile';
import { RecentImpactsResponse } from '@api/v2/users/behaviourScore/types';

const BehaviorScoreCard = ({ onPress }: Props) => {
  const { data: userData } = useUserDetailsQuery();
  const { data } = useUserDetailsQuery({
    select: (data) => ({
      matchWithMaxAge: data.matchWithMaxAge,
      matchWithMinAge: data.matchWithMinAge,
    }),
  });
  const age = (userData ? getAge(userData?.dob) : 0) ?? 0;
  const [isLottiePlayFinish, setIsLottiePlayFinish] = useState(false);
  const { data: behaviourScoreData } = useBehaviourScore();
  const onAnimationFinish = () => {
    setIsLottiePlayFinish(true);
  };
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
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
    data?.matchWithMaxAge,
    data?.matchWithMinAge,
  ]);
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
    <Pressable style={styles.wrapper} onPress={onPress}>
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
        <Animated.View
          style={[
            styles.infoWrap,
            {
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim,
            },
          ]}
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
        </Animated.View>
      </Show>
    </Pressable>
  );
};

export default BehaviorScoreCard;
