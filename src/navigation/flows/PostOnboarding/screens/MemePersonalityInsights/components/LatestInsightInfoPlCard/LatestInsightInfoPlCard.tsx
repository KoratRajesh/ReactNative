import { Pressable, View } from 'react-native';
import {
  ArrowIcon,
  Divider,
  PlusIcon,
  ShareIcon,
  Show,
  StyledText,
} from '@components';
import { colors } from '@foundation';
import {
  useFetchMyProfileMemeInsightsQuery,
  useInsightAddtToProfileMutation,
  usePaginatedMemeInsightsQuery,
} from '@hooks';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';
import { Animated } from 'react-native';
import { useMemo, useRef, useState } from 'react';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';
import SwipeMemesToRevealView from '../SwipeMemesToRevealView';

const FIXED_HEIGHT = 44;
/* <PersonalityInsightsCard onTapCard={onTapPersonalityInsightsCard} /> */

const LatestInsightInfoPlCard = () => {
  const { data: insights } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const lastPage = insights?.pages?.length
    ? insights.pages[insights.pages.length - 1]
    : undefined;

  const firstInsightGenerated = lastPage?.firstInsightGenerated ?? false;
  const haveFeedback = false;

  const onTapSwipeMemesToReveal = () => {};

  return (
    <Show
      when={firstInsightGenerated}
      fallback={
        <SwipeMemesToRevealView
          onTapSwipeMemesToReveal={onTapSwipeMemesToReveal}
        />
      }
    >
      <Show fallback={<LatestInsightAddToProfileCard />} when={haveFeedback}>
        <InsightHaveFeedback />
      </Show>
    </Show>
  );
};

export default LatestInsightInfoPlCard;

const LatestInsightAddToProfileCard = () => {
  const AnimatedFastImage = Animated.createAnimatedComponent(FastImage);
  const [imageWidth, setImageWidth] = useState(0);
  const onImageLoad = (event) => {
    const { width, height } = event.nativeEvent;
    const calculatedWidth = (width / height) * FIXED_HEIGHT;
    setImageWidth(calculatedWidth);
  };

  const { data: myInsights = [] } = useFetchMyProfileMemeInsightsQuery({
    select: (data) => data.insights ?? [],
  });
  const { data: insights } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const selectedInsight = useMemo(() => {
    const allInsights =
      insights?.pages?.flatMap((page) => page.insights.all) ?? [];
    return allInsights.length > 0 ? allInsights[0] : null;
  }, [insights]);

  const isRelatable = selectedInsight?.status === 'RELATABLE';
  const isAddedInProfile = myInsights.some(
    (pi) => pi.id === selectedInsight?.id
  );
  const { mutateAsync: addCardInProfile } = useInsightAddtToProfileMutation({
    onSuccess: () => {},
  });

  const onTapAddToProfile = () => {
    if (!selectedInsight) return;
    const updatedInsights = [...myInsights, selectedInsight];
    addCardInProfile({ myInsights: updatedInsights });
  };

  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={selectedInsight?.gradient ?? []}
        style={styles.gradientHeaderBg}
      />
      <FastImage
        source={{ uri: selectedInsight?.pattern, cache: 'immutable' }}
        style={styles.bgImage}
      />
      <View style={styles.titleWrap}>
        <StyledText style={styles.titleText} variant="h4">
          {`${
            isRelatable
              ? 'Show your personality to matches'
              : 'Is this really you?'
          }`}
        </StyledText>
        <Show when={!isRelatable}>
          <View style={styles.newTag}>
            <StyledText style={styles.newText} variant="c1-m">
              New
            </StyledText>
          </View>
        </Show>
      </View>
      <View style={styles.insideWrap}>
        <View style={styles.infoWrap}>
          <AnimatedFastImage
            resizeMode="contain"
            source={{ uri: selectedInsight?.graphic, cache: 'immutable' }}
            style={[
              styles.graphics,
              {
                width: imageWidth,
              },
            ]}
            onLoad={onImageLoad}
          />

          <StyledText
            numberOfLines={2}
            style={styles.insightText}
            variant="b2-m"
          >
            {selectedInsight?.insightText}
          </StyledText>
        </View>
        <Divider color={colors.divider.dividerWhiteDiv} />
        <Pressable style={styles.buttonWrapper} onPress={onTapAddToProfile}>
          <Show
            when={isRelatable}
            fallback={
              <>
                <StyledText style={styles.buttonText}>
                  View personality
                </StyledText>
                <ArrowIcon color={colors.primary.yaleBlue} size={14} />
              </>
            }
          >
            <Show
              when={isAddedInProfile}
              fallback={
                <>
                  <ShareIcon
                    color={colors.primary.yaleBlue}
                    size={16}
                    strokeWidth={2.2}
                  />
                  <StyledText style={styles.buttonText}>
                    Share with friends
                  </StyledText>
                </>
              }
            >
              <>
                <PlusIcon color={colors.primary.yaleBlue} size={18} />
                <StyledText style={styles.buttonText}>
                  Add to profile
                </StyledText>
              </>
            </Show>
          </Show>
        </Pressable>
      </View>
    </View>
  );
};

const InsightHaveFeedback = () => {
  const lottieRef = useRef<AnimatedLottieView>(null);
  return (
    <View style={styles.feedbackStateWrapper}>
      <AnimatedLottieView
        ref={lottieRef}
        autoPlay
        loop
        cacheComposition={false}
        source={require('@assets/lottie/personality-insights/pi_without_bg.json')}
        speed={1}
        style={styles.emptyStateLottie}
      />
      <StyledText style={styles.feedbackInfoText} variant="b2-m">
        We have shared your feedback with Schmooze AI. Keep swiping to improve
        the prediction about personality 💁🏻
      </StyledText>
    </View>
  );
};

// const Feedback = () => {
//   const lottieRef = useRef<AnimatedLottieView>(null);
//   return (
//     <View style={styles.fallbackStateWrapper}>
//       <AnimatedLottieView
//         ref={lottieRef}
//         autoPlay
//         loop
//         cacheComposition={false}
//         source={require('@assets/lottie/personality-insights/pi_without_bg.json')}
//         speed={1}
//         style={styles.fallbackStateLottie}
//       />
//       <StyledText style={styles.feedbackInfoText} variant="b2-m">
//         {`Swipe memes consciously to get your "Schmooze AI Personality"`}
//       </StyledText>
//     </View>
//   );
// };
