import { AnimatedText, Show } from '@components';
import { AnalyticsManager, EventEnum } from '@managers';
import AnimatedLottieView from 'lottie-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as RN from 'react-native';
import { Pressable, View } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import styles from './styles';
import { Props } from './types';

// Constants moved outside to prevent recreation
const SPACING = 8;
const SCALE_DIFF = 0.05;
const MAX_CARDS = 3;
const CARD_CHANGE_TIME = 4400;
const PROGRESS_DURATION = 3200;
const RESET_DURATION = 500;

const cardColors = ['#10262F', '#1D4852', '#22515C'] as const;

// Animation configuration objects to prevent recreation
const PROGRESS_ANIMATION_CONFIG = {
  toValue: 0,
  duration: PROGRESS_DURATION,
  useNativeDriver: false,
} as const;

const TIMING_CONFIG = {
  duration: RESET_DURATION,
} as const;

const StackCardsSliderView = ({
  povDetails,
  version,
  onPress,
  isPovCardVisible,
  isCardLongPressed,
  setCurrentInsight,
  variant,
}: Props) => {
  const listToRender = useMemo(() => {
    const modifiedList = [...povDetails];
    if (version === 0 && povDetails.length > 0) {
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

  const [cards, setCards] = useState(() => listToRender);
  const [topCardId, setTopCardId] = useState(() =>
    listToRender.length > 0 ? listToRender[0] : ''
  );
  const [startTyping, setStartTyping] = useState(isPovCardVisible);
  const [stopAnimation, setStopAnimation] = useState(!isPovCardVisible);

  const prevIsPovVisibleRef = useRef(isPovCardVisible);
  const prevCardLongPressed = useRef(isCardLongPressed);
  const cycleRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef<AnimatedLottieView>(null);
  const currentIndexRef = useRef(0);
  const bgColorRef = useRef<string | null>(null);
  const hapticTriggeredRef = useRef(true);
  const cardsLengthRef = useRef(cards.length);
  const isVisibleRef = useRef(isPovCardVisible);

  const animation = useSharedValue(0);
  const progressAnim = useMemo(() => new RN.Animated.Value(100), []);
  cardsLengthRef.current = cards.length;
  isVisibleRef.current = isPovCardVisible;

  const translateYMultiplier = (MAX_CARDS - 1) * SPACING;
  const offsetY1 = -SPACING;
  const offsetY2 = -2 * SPACING;
  const scale1 = 1 - SCALE_DIFF;
  const scale2 = 1 - 2 * SCALE_DIFF;

  const style0 = useAnimatedStyle(() => ({
    transform: [
      { translateY: animation.value * translateYMultiplier },
      { scale: 1 },
    ],
    zIndex: MAX_CARDS,
  }));

  const style1 = useAnimatedStyle(() => ({
    transform: [
      { translateY: offsetY1 + animation.value * SPACING },
      { scale: scale1 + animation.value * SCALE_DIFF },
    ],
    zIndex: MAX_CARDS - 1,
  }));

  const style2 = useAnimatedStyle(() => ({
    transform: [
      { translateY: offsetY2 + animation.value * SPACING },
      { scale: scale2 + animation.value * SCALE_DIFF },
    ],
    zIndex: MAX_CARDS - 2,
  }));

  const animatedStyles = useMemo(
    () => [style0, style1, style2],
    [style0, style1, style2]
  );

  const analyticsProperties = useMemo(
    () => ({
      from: variant === 'green' ? 'PR' : 'SY',
    }),
    [variant]
  );

  const logEvent = useCallback(
    (isForLoading: boolean) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.POV2,
        eventName: isForLoading ? 'insight loading' : 'insight generated',
        properties: analyticsProperties,
      });
    },
    [analyticsProperties]
  );

  const moveCardToBack = useCallback(() => {
    setCards((prev) => {
      const updated = [...prev];
      const first = updated.shift();
      if (first) updated.push(first);
      if (updated.length > 0) setTopCardId(updated[0]);
      bgColorRef.current = null;
      currentIndexRef.current =
        (currentIndexRef.current + 1) % listToRender.length;
      setCurrentInsight(currentIndexRef.current);

      requestAnimationFrame(() => {
        logEvent(false);
        setStartTyping(true);
      });

      return updated;
    });
  }, [listToRender.length, logEvent, setCurrentInsight]);

  const startCycle = useCallback(() => {
    if (
      cycleRef.current ||
      !isVisibleRef.current ||
      cardsLengthRef.current <= 1
    )
      return;

    cycleRef.current = setInterval(() => {
      if (animation.value !== 0) return;

      bgColorRef.current = cardColors[cardColors.length - 1];
      setStartTyping(false);
      logEvent(true);
      progressAnim.setValue(100);

      // Use requestAnimationFrame for better performance
      RN.Animated.timing(progressAnim, PROGRESS_ANIMATION_CONFIG).start();

      // Use requestAnimationFrame instead of setTimeout for smoother animations
      requestAnimationFrame(() => {
        animation.value = withTiming(1, TIMING_CONFIG, (finished) => {
          if (finished) {
            runOnJS(moveCardToBack)();
            // Reset animation value after completion
            requestAnimationFrame(() => {
              animation.value = 0;
            });
          }
        });
      });
    }, CARD_CHANGE_TIME);
  }, [logEvent, progressAnim, animation, moveCardToBack]);

  const cleanup = useCallback(() => {
    if (cycleRef.current) {
      clearInterval(cycleRef.current);
      cycleRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!stopAnimation && cards.length > 1) {
      startCycle();
    }
    return cleanup;
  }, [stopAnimation, cards.length, startCycle, cleanup]);

  useEffect(() => {
    if (prevIsPovVisibleRef.current !== isPovCardVisible) {
      prevIsPovVisibleRef.current = isPovCardVisible;
      if (!isPovCardVisible) {
        setStartTyping(false);
        progressRef.current?.reset();
        progressAnim.stopAnimation();
        cleanup();
      } else {
        logEvent(false);
        setStartTyping(true);
        startCycle();
      }
    }
  }, [isPovCardVisible, logEvent, startCycle, cleanup, progressAnim]);

  const cardIndices = useMemo(() => {
    if (cards.length >= 3) return [0, 1, 2];
    if (cards.length === 2) return [0, 1];
    if (cards.length === 1) return [0];
    return [];
  }, [cards.length]);

  const onTypingDone = useCallback(() => {}, []);

  const onHoldCard = useCallback(() => {
    setStopAnimation(true);
    progressRef.current?.pause();
  }, []);

  const onReleaseCard = useCallback(() => {
    setStopAnimation(false);
    progressRef.current?.play();
  }, []);

  useEffect(() => {
    if (prevCardLongPressed.current !== isCardLongPressed) {
      prevCardLongPressed.current = isCardLongPressed;
      if (isCardLongPressed) {
        onHoldCard();
      } else {
        onReleaseCard();
      }
    }
  }, [isCardLongPressed, onHoldCard, onReleaseCard]);

  const handleCardPress = useCallback(
    (index: number) => {
      onPress(index);
    },
    [onPress]
  );

  const renderedCards = useMemo(
    () =>
      cardIndices.map((index) => {
        const backgroundColor = bgColorRef.current || cardColors[index];
        const cardContent = cards[index];
        const isTopCard = topCardId === cardContent;
        const shouldShowProgress = cards.length > 1 && isTopCard && startTyping;
        const shouldShowTyping = isTopCard && startTyping;
  const renderedCards = useMemo(
    () =>
      cardIndices.map((index) => {
        const backgroundColor = bgColorRef.current || cardColors[index];
        const cardContent = cards[index];
        const isTopCard = topCardId === cardContent;
        const shouldShowProgress = cards.length > 1 && isTopCard && startTyping;
        const shouldShowTyping = isTopCard && startTyping;

        const cardStyle = [
          styles.card,
          {
            backgroundColor:
              index === 1 && bgColorRef.current
                ? cardColors[0]
                : backgroundColor,
          },
        ];

        return (
          <Animated.View
            key={`card-${index}-${cardContent?.substring(0, 3)}`}
            style={[animatedStyles[index], styles.cardsWrap]}
          >
            <Pressable
              style={cardStyle}
              onLongPress={onHoldCard}
              onPress={() => handleCardPress(index)}
              onPressIn={onHoldCard}
              onPressOut={onReleaseCard}
            >
              <View style={styles.progressContainer}>
                <Show when={shouldShowProgress}>
                  <AnimatedLottieView
                    ref={progressRef}
                    autoPlay
                    cacheComposition
                    loop={false}
                    source={require('@lottie/common/progress.json')}
                    style={styles.progressBar}
                  />
                </Show>
              </View>
              <Show
                when={shouldShowTyping}
                fallback={
                  <AnimatedLottieView
                    autoPlay
                    cacheComposition
                    loop
                    source={require('@lottie/match-recommendation/pov-green-shimmer.json')}
                    style={styles.shimmerLottie}
                  />
                }
              >
                <View style={styles.animatedTextWrap}>
                  <AnimatedText
                    forPovCard
                    containerStyle={styles.animatedContainerStyle}
                    content={cardContent}
                    disableHaptics={hapticTriggeredRef.current}
                    duration={500}
                    style={styles.text}
                    variant="h3-i"
                    onFinish={onTypingDone}
                  />
                </View>
              </Show>
            </Pressable>
          </Animated.View>
        );
      }),
    [
      cardIndices,
      cards,
      topCardId,
      startTyping,
      animatedStyles,
      onHoldCard,
      onReleaseCard,
      handleCardPress,
      onTypingDone,
    ]
  );

  return <View style={styles.container}>{renderedCards}</View>;
};

export default StackCardsSliderView;
