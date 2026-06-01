import { CrossIcon, ScreenFrame, StyledText } from '@components';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { memo, useCallback, useEffect, useMemo, useState, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gender } from '@types';
import AnimatedLottieView from 'lottie-react-native';
import type { ComponentProps } from 'react';
import { useUserDetailsQuery } from '@hooks';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
  cancelAnimation,
  withSequence,
} from 'react-native-reanimated';
import { convertBase100ToHex } from '@utils';
import { IntroOptionType } from '@navigation/flows/PostOnboarding/screens/IntroGuide/types';

export type Props = {
  flow: 'onboarding' | 'home';
  onPressCloseOrSkip: () => void;
  onPressNext: (type: IntroOptionType, autoChange: boolean) => void;
  onPressPrev: (type: IntroOptionType, autoChange: boolean) => void;
  initial: IntroOptionType;
};

const STORY_ORDER: IntroOptionType[] = ['swipe', 'search', 'matchmaker'];
const STORY_COUNT = STORY_ORDER.length;

// const STORY_DURATIONS: Record<IntroOptionType, number> = {
//   swipe: 7600,
//   search: 11000,
//   matchmaker: 11000,
// };

type LottieJSON = {
  op?: number;
  ip?: number;
  fr?: number;
};

const getLottieDuration = (lottieObj: unknown) => {
  const obj = lottieObj as LottieJSON;
  if (obj && typeof obj.op === 'number' && typeof obj.fr === 'number') {
    return ((obj.op - (obj.ip || 0)) / obj.fr) * 1000;
  }
  return 8000;
};

const maleBg = {
  swipe: require('@lottie/intro-guide/men_memes.json'),
  search: require('@lottie/intro-guide/men_people_finder.json'),
  matchmaker: require('@lottie/intro-guide/men_match_maker.json'),
};

// Shared female assets for Female & Non-Binary
const femaleBg = {
  swipe: require('@lottie/intro-guide/women_memes.json'),
  search: require('@lottie/intro-guide/women_people_finder.json'),
  matchmaker: require('@lottie/intro-guide/women_match_maker.json'),
};
const femaleInfo = {
  swipe: require('@lottie/intro-guide/women_1_meme.json'),
  search: require('@lottie/intro-guide/women_2_search.json'),
  matchmaker: require('@lottie/intro-guide/women_3_mm.json'),
};
const maleInfo = {
  swipe: require('@lottie/intro-guide/men_1_meme.json'),
  search: require('@lottie/intro-guide/men_2_search.json'),
  matchmaker: require('@lottie/intro-guide/men_3_mm.json'),
};

type LottieSource = ComponentProps<typeof AnimatedLottieView>['source'];
const bgLottie: Record<Gender, Record<IntroOptionType, LottieSource>> = {
  Male: maleBg,
  Female: femaleBg,
  'Non-Binary': femaleBg,
};

const infoLottie: Record<Gender, Record<IntroOptionType, LottieSource>> = {
  Male: maleInfo,
  Female: femaleInfo,
  'Non-Binary': femaleInfo,
};

const skipTextStyle = { color: colors.common.white };

// --- Progress Bar Segment ---
const ProgressSegment = memo(
  ({
    index,
    activeIndex,
    duration,
    isPaused,
  }: {
    index: number;
    activeIndex: number;
    duration: number;
    isPaused: boolean;
  }) => {
    const progress = useSharedValue(0);
    const prevActiveIndex = useRef(activeIndex);

    useEffect(() => {
      const isNewActive =
        prevActiveIndex.current !== activeIndex && index === activeIndex;
      prevActiveIndex.current = activeIndex;

      if (index < activeIndex) {
        progress.value = 1;
      } else if (index === activeIndex) {
        if (isPaused) {
          cancelAnimation(progress);
        } else {
          if (isNewActive) {
            cancelAnimation(progress);
            progress.value = withSequence(
              withTiming(0, { duration: 0 }),
              withTiming(1, {
                duration,
                easing: Easing.linear,
              })
            );
          } else {
            const remainingDuration = duration * (1 - progress.value);
            progress.value = withTiming(1, {
              duration: remainingDuration,
              easing: Easing.linear,
            });
          }
        }
      } else {
        progress.value = 0;
      }

      return () => {
        if (index !== activeIndex) {
          cancelAnimation(progress);
        }
      };
    }, [activeIndex, index, progress, duration, isPaused]);

    const animatedStyle = useAnimatedStyle(() => ({
      width: `${progress.value * 100}%`,
    }));

    return (
      <View style={styles.progressSegmentBg}>
        <Animated.View style={[styles.progressSegmentFill, animatedStyle]} />
      </View>
    );
  }
);

const IntroGuideStoriesWrapper = ({
  onPressCloseOrSkip,
  flow,
  onPressNext,
  onPressPrev,
  initial,
}: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = useMemo<ViewStyle>(
    () => ({ paddingTop: Math.max(top, dimensions[12]) }),
    [top]
  );

  const { data: userDetails } = useUserDetailsQuery();
  const lottieGender = userDetails?.gender ?? 'Male';
  const [activeIndex, setActiveIndex] = useState(() => {
    const idx = STORY_ORDER.indexOf(initial);
    return idx >= 0 ? idx : 0;
  });

  const [isPaused, setIsPaused] = useState(false);
  const infoLottieRef = useRef<AnimatedLottieView>(null);
  const bgLottieRef = useRef<AnimatedLottieView>(null);

  useEffect(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [activeIndex]);

  useEffect(() => {
    if (isPaused) {
      infoLottieRef.current?.pause();
      bgLottieRef.current?.pause();
    } else {
      infoLottieRef.current?.resume();
      bgLottieRef.current?.resume();
    }
  }, [isPaused]);

  const currentStory = STORY_ORDER[activeIndex];
  const isHome = flow === 'home';

  const goToNext = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev < STORY_COUNT - 1) {
        const next = prev + 1;
        onPressNext(STORY_ORDER[next], true);
        return next;
      }
      return prev;
    });
  }, [onPressNext]);

  const handleTapLeft = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev > 0) {
        const next = prev - 1;
        onPressPrev(STORY_ORDER[next], true);
        return next;
      }
      return prev;
    });
  }, [onPressPrev]);

  console.log(getLottieDuration(infoLottie[lottieGender]['swipe']));
  console.log(getLottieDuration(infoLottie[lottieGender]['search']));
  console.log(getLottieDuration(infoLottie[lottieGender]['matchmaker']));

  const handleTapRight = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev < STORY_COUNT - 1) {
        const next = prev + 1;
        onPressNext(STORY_ORDER[next], false);
        return next;
      }
      onPressCloseOrSkip();
      return prev;
    });
  }, [onPressNext, onPressCloseOrSkip]);

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        {/* Background Lottie */}
        <AnimatedLottieView
          key={`bg-${currentStory}`}
          ref={bgLottieRef}
          autoPlay
          cacheComposition={false}
          loop={false}
          resizeMode="cover"
          source={bgLottie[lottieGender][currentStory]}
          style={styles.bgLottie}
        />

        {/* Info Lottie - overlay at bottom */}
        <AnimatedLottieView
          key={`info-${currentStory}`}
          ref={infoLottieRef}
          autoPlay
          cacheComposition={false}
          loop={false}
          resizeMode="contain"
          source={infoLottie[lottieGender][currentStory]}
          style={styles.infoLottie}
          onAnimationFinish={goToNext}
        />

        {/* Tap zones */}
        <View pointerEvents="box-none" style={styles.tapContainer}>
          <Pressable
            style={styles.tapLeft}
            onPress={handleTapLeft}
            onPressOut={() => setIsPaused(false)}
            onLongPress={() => {
              setIsPaused(true);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }}
          />
          <Pressable
            style={styles.tapRight}
            onPress={handleTapRight}
            onPressOut={() => setIsPaused(false)}
            onLongPress={() => {
              setIsPaused(true);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }}
          />
        </View>

        {/* Top overlay */}
        <View style={[styles.topOverlay, wrapperStyles]}>
          {isHome ? (
            <Pressable style={styles.closeButton} onPress={onPressCloseOrSkip}>
              <CrossIcon color={colors.common.white} size={dimensions[4]} />
            </Pressable>
          ) : null}

          <View style={styles.progressContainer}>
            {STORY_ORDER.map((story, index) => (
              <ProgressSegment
                key={story}
                activeIndex={activeIndex}
                // duration={STORY_DURATIONS[story]}
                duration={getLottieDuration(infoLottie[lottieGender][story])}
                index={index}
                isPaused={isPaused}
              />
            ))}
          </View>

          {!isHome ? (
            <Pressable style={styles.closeButton} onPress={onPressCloseOrSkip}>
              <StyledText style={skipTextStyle} variant="h4">
                Skip
              </StyledText>
            </Pressable>
          ) : null}
        </View>
      </View>
    </ScreenFrame>
  );
};

const styles = StyleSheet.create({
  bgLottie: StyleSheet.absoluteFillObject,
  closeButton: {
    backgroundColor: colors.common.black + convertBase100ToHex(20),
    borderColor: colors.common.white + convertBase100ToHex(17),
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    padding: dimensions[1.5],
  },
  infoLottie: {
    bottom: 60,
    height: '50%',
    left: 0,
    position: 'absolute',
    right: 0,
    width: '100%',
  },
  progressContainer: {
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[3],
  },
  progressSegmentBg: {
    backgroundColor: colors.common.white + convertBase100ToHex(30),
    borderRadius: borderRadii.xs,
    flex: 1,
    height: 3,
    overflow: 'hidden',
  },
  progressSegmentFill: {
    backgroundColor: colors.background.tidalGreen,
    borderRadius: borderRadii.xs,
    height: '100%',
  },
  tapContainer: {
    flexDirection: 'row',
    ...StyleSheet.absoluteFillObject,
  },
  tapLeft: {
    flex: 1,
  },
  tapRight: {
    flex: 2,
  },
  topOverlay: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  wrapper: {
    flex: 1,
  },
});

export default memo(IntroGuideStoriesWrapper);
