import { AnimatedText, Show } from '@components';
import AnimatedLottieView from 'lottie-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from 'react-native-reanimated';
import styles from './styles';
import { Props } from './types';

const SPACING = 8;
const SCALE_DIFF = 0.05;
const MAX_CARDS = 3;
const CARD_CHANGE_TIME = 4400;
const PROGRESS_DURATION = 3200;
const RESET_DURATION = 500;

const cardColors = ['#10262F', '#1D4852', '#22515C'];

const StackCardsSliderView = ({
  povDetails,
  version,
  onPress,
  isPovCardVisible,
  setCurrentInsight,
}: Props) => {
  // Refs for avoiding unnecessary re-renders
  const prevIsPovVisibleRef = useRef(isPovCardVisible);
  const cycleRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef<AnimatedLottieView>(null);
  const currentIndexRef = useRef(0);
  const isVisibleRef = useRef(isPovCardVisible);
  const cardsLengthRef = useRef(0);
  const cleanupRef = useRef<(() => void)[]>([]);

  // Memoized data to prevent recalculations
  const listToRender = useMemo(() => {
    const modifiedList = [...povDetails];
    if (version === 0) {
      modifiedList.unshift(povDetails[0]);
    }
    return modifiedList
      .filter(
        (item) =>
          item.cardType === 'schmooze_predicts' &&
          item.prompt !== undefined &&
          item.prompt.length > 0
      )
      .flatMap((item) => item.prompt);
  }, [povDetails, version]);

  // State management with minimal re-renders
  const [cards, setCards] = useState(() => listToRender);
  const [topCardId, setTopCardId] = useState(() =>
    listToRender.length > 0 ? listToRender[0] : ''
  );
  const [startTyping, setStartTyping] = useState(isPovCardVisible);
  const [isPaused, setIsPaused] = useState(false);

  // Shared values for animations
  const animation = useSharedValue(0);
  const progressValue = useSharedValue(1);

  // Update refs
  cardsLengthRef.current = cards.length;
  isVisibleRef.current = isPovCardVisible;

  // Optimized animated styles
  const style0 = useAnimatedStyle(() => {
    return {
      transform: [
        { translateY: animation.value * ((MAX_CARDS - 1) * SPACING) },
        { scale: 1 },
      ],
      zIndex: MAX_CARDS,
    };
  });

  const style1 = useAnimatedStyle(() => {
    const offsetY = -SPACING;
    const scale = 1 - SCALE_DIFF;
    return {
      transform: [
        { translateY: offsetY + animation.value * SPACING },
        { scale: scale + animation.value * SCALE_DIFF },
      ],
      zIndex: MAX_CARDS - 1,
    };
  });

  const style2 = useAnimatedStyle(() => {
    const offsetY = -2 * SPACING;
    const scale = 1 - 2 * SCALE_DIFF;
    return {
      transform: [
        { translateY: offsetY + animation.value * SPACING },
        { scale: scale + animation.value * SCALE_DIFF },
      ],
      zIndex: MAX_CARDS - 2,
    };
  });

  const animatedStyles = [style0, style1, style2];

  // Optimized card cycling with proper cleanup
  const moveCardToBack = useCallback(() => {
    setCards((prev) => {
      const updated = [...prev];
      const first = updated.shift();
      if (first) updated.push(first);
      if (updated.length > 0) setTopCardId(updated[0]);
      currentIndexRef.current = (currentIndexRef.current + 1) % listToRender.length;
      setCurrentInsight(currentIndexRef.current);

      // Delay typing start to avoid animation conflicts
      const timeout = setTimeout(() => {
        setStartTyping(true);
      }, 300);

      cleanupRef.current.push(() => clearTimeout(timeout));
      return updated;
    });
  }, [listToRender.length, setCurrentInsight]);

  // Optimized progress animation using shared values
  const startProgressAnimation = useCallback(() => {
    progressValue.value = 1;
    progressValue.value = withTiming(0, { duration: PROGRESS_DURATION });
  }, [progressValue]);

  // Centralized cycle management
  const startCycle = useCallback(() => {
    if (cycleRef.current || !isVisibleRef.current || cardsLengthRef.current <= 1) {
      return;
    }

    cycleRef.current = setInterval(() => {
      if (isPaused) return;

      setStartTyping(false);
      startProgressAnimation();

      animation.value = withTiming(1, { duration: RESET_DURATION }, (finished) => {
        if (finished) {
          runOnJS(moveCardToBack)();
        }
      });

      const resetTimeout = setTimeout(() => {
        animation.value = 0;
      }, RESET_DURATION);

      cleanupRef.current.push(() => clearTimeout(resetTimeout));
    }, CARD_CHANGE_TIME);
  }, [isPaused, startProgressAnimation, animation, moveCardToBack]);

  // Cleanup function
  const cleanup = useCallback(() => {
    if (cycleRef.current) {
      clearInterval(cycleRef.current);
      cycleRef.current = null;
    }

    cleanupRef.current.forEach(fn => fn());
    cleanupRef.current = [];

    if (progressRef.current) {
      progressRef.current.reset();
    }
  }, []);

  // Effect for managing visibility changes
  useEffect(() => {
    if (prevIsPovVisibleRef.current !== isPovCardVisible) {
      prevIsPovVisibleRef.current = isPovCardVisible;

      if (!isPovCardVisible) {
        setStartTyping(false);
        cleanup();
      } else {
        setStartTyping(true);
        startCycle();
      }
    }
  }, [isPovCardVisible, startCycle, cleanup]);

  // Effect for starting/stopping animation cycle
  useEffect(() => {
    if (isPovCardVisible && cards.length > 1 && !isPaused) {
      startCycle();
    }

    return cleanup;
  }, [isPovCardVisible, cards.length, isPaused, startCycle, cleanup]);

  // Memoized card indices
  const cardIndices = useMemo(() => {
    if (cards.length >= 3) return [0, 1, 2];
    if (cards.length === 2) return [0, 1];
    if (cards.length === 1) return [0];
    return [];
  }, [cards.length]);

  // Optimized interaction handlers
  const handlePressIn = useCallback(() => {
    setIsPaused(true);
    progressRef.current?.pause();
  }, []);

  const handlePressOut = useCallback(() => {
    setIsPaused(false);
    progressRef.current?.play();
  }, []);

  const handlePress = useCallback((index: number) => {
    onPress(index);
  }, [onPress]);

  // Memoized progress bar component to prevent unnecessary re-renders
  const ProgressBar = useMemo(() => {
    if (cards.length <= 1) return null;

    return (
      <AnimatedLottieView
        ref={progressRef}
        cacheComposition
        hardwareAccelerationAndroid
        autoPlay={false}
        loop={false}
        source={require('@lottie/common/progress.json')}
        style={styles.progressBar}
      />
    );
  }, [cards.length]);

  // Memoized shimmer component
  const ShimmerAnimation = useMemo(() => (
    <AnimatedLottieView
      autoPlay
      cacheComposition
      hardwareAccelerationAndroid
      loop
      resizeMode="contain"
      source={require('@lottie/match-recommendation/pov-green-shimmer.json')}
      style={styles.shimmerLottie}
    />
  ), []);

  return (
    <View style={styles.container}>
      {cardIndices.map((index) => {
        const backgroundColor = cardColors[index];
        const isTopCard = topCardId === cards[index];

        return (
          <Animated.View
            key={`card-${index}-${cards[index]?.substring(0, 10)}`}
            style={[animatedStyles[index], styles.cardsWrap]}
          >
            <Pressable
              style={[
                styles.card,
                { backgroundColor },
              ]}
              onPress={() => handlePress(index)}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
            >
              <View style={styles.progressContainer}>
                <Show when={isTopCard ? startTyping : null}>
                  {ProgressBar}
                </Show>
              </View>

              <Show
                fallback={ShimmerAnimation}
                when={isTopCard ? startTyping : null}
              >
                <View style={styles.animatedTextWrap}>
                  <AnimatedText
                    forPovCard
                    containerStyle={styles.animatedContainerStyle}
                    content={cards[index]}
                    duration={500}
                    style={styles.text}
                    variant="h3-i"
                  />
                </View>
              </Show>
            </Pressable>
          </Animated.View>
        );
      })}
    </View>
  );
};

export default StackCardsSliderView;
