import { AnimatedText, Show } from '@components';
import { View } from 'react-native';
import styles from './styles';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AnimatedLottieView from 'lottie-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import * as RN from 'react-native';
import { Props } from './types';
import { Pressable } from 'react-native';
import { AnalyticsManager, EventEnum } from '@managers';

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
  isCardLongPressed,
  setCurrentInsight,
  variant,
}: Props) => {
  const prevIsPovVisibleRef = useRef(isPovCardVisible);
  const [stopAnimation, setStopAnimation] = useState(!isPovCardVisible);
  const cycleRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef<AnimatedLottieView>(null);
  const currentIndexRef = useRef(0);
  const bgColorRef = useRef<string | null>(null);
  const hapticTriggeredRef = useRef(true);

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
  const progressAnim = useRef(new RN.Animated.Value(100)).current;
  const [cards, setCards] = useState(listToRender);
  const animation = useSharedValue(0);
  const [topCardId, setTopCardId] = useState(() =>
    listToRender.length > 0 ? listToRender[0] : ''
  );
  const [startTyping, setStartTyping] = useState(isPovCardVisible);
  const style0 = useAnimatedStyle(() => {
    return {
      transform: [
        { translateY: animation.value * ((MAX_CARDS - 1) * SPACING) },
        { scale: 1 },
      ],
      zIndex: MAX_CARDS,
    };
  });

  const cardsLengthRef = useRef(cards.length);
  cardsLengthRef.current = cards.length;
  const isVisibleRef = useRef(isPovCardVisible);
  isVisibleRef.current = isPovCardVisible;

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

  const logEvent = useCallback(
    (isForLoading: boolean) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.POV2,
        eventName: isForLoading ? 'insight loading' : 'insight generated',
        properties: {
          from: variant === 'green' ? 'PR' : 'SY',
        },
      });
    },
    [variant]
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
      setTimeout(() => {
        logEvent(false);
        setStartTyping(true);
      }, 300);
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
      bgColorRef.current = cardColors[cardColors.length - 1];
      setStartTyping(false);
      logEvent(true);
      progressAnim.setValue(100);
      RN.Animated.timing(progressAnim, {
        toValue: 0,
        duration: PROGRESS_DURATION,
        useNativeDriver: false,
      }).start();
      animation.value = withTiming(1, { duration: RESET_DURATION }, () => {
        runOnJS(moveCardToBack)();
      });
      setTimeout(() => {
        animation.value = 0;
      }, RESET_DURATION);
    }, CARD_CHANGE_TIME);
  }, [logEvent, progressAnim, animation, moveCardToBack]);

  useEffect(() => {
    if (!stopAnimation && cards.length > 1) {
      startCycle();
    }
    return () => {
      if (cycleRef.current) {
        clearInterval(cycleRef.current);
        cycleRef.current = null;
      }
    };
  }, [stopAnimation, cards.length, startCycle]);

  useEffect(() => {
    if (prevIsPovVisibleRef.current !== isPovCardVisible) {
      prevIsPovVisibleRef.current = isPovCardVisible;
      if (!isPovCardVisible) {
        setStartTyping(false);
        if (progressRef.current) {
          progressRef.current.reset();
        }
        if (cycleRef.current) {
          clearInterval(cycleRef.current);
          cycleRef.current = null;
        }
      } else {
        logEvent(false);
        setStartTyping(true);
        startCycle();
      }
    }
  }, [isPovCardVisible, logEvent, startCycle]);

  const cardIndices = useMemo(() => {
    if (cards.length >= 3) return [0, 1, 2];
    if (cards.length === 2) return [0, 1];
    if (cards.length === 1) return [0];
    return [];
  }, [cards.length]);

  const onTypingDone = () => {
    // if (!hapticTriggeredRef.current) {
    //   hapticTriggeredRef.current = true;
    // }
  };

  const onHoldCard = () => {
    setStopAnimation(true);
    progressRef.current?.pause();
  };
  const onReleaseCard = () => {
    setStopAnimation(false);
    progressRef.current?.play();
  };

  const prevCardLongPressed = useRef<boolean>(false);
  useEffect(() => {
    if (prevCardLongPressed.current !== isCardLongPressed) {
      prevCardLongPressed.current = isCardLongPressed;
      if (isCardLongPressed) {
        onHoldCard();
      } else {
        onReleaseCard();
      }
    }
  }, [isCardLongPressed]);

  return (
    <View style={styles.container}>
      {cardIndices.map((index) => {
        const backgroundColor = bgColorRef.current || cardColors[index];
        return (
          <Animated.View
            key={`card-${index}-${cards[index]?.substring(0, 3)}`}
            style={[animatedStyles[index], styles.cardsWrap]}
          >
            <Pressable
              style={[
                styles.card,
                {
                  backgroundColor:
                    index === 1 && bgColorRef.current
                      ? cardColors[0]
                      : backgroundColor,
                },
              ]}
              onLongPress={onHoldCard}
              onPress={() => onPress(index)}
              onPressIn={onHoldCard}
              onPressOut={onReleaseCard}
            >
              <View style={styles.progressContainer}>
                <Show
                  when={
                    cards.length > 1 &&
                    topCardId === cards[index] &&
                    startTyping
                  }
                >
                  <AnimatedLottieView
                    ref={progressRef}
                    autoPlay
                    loop={false}
                    source={require('@lottie/common/progress.json')}
                    style={styles.progressBar}
                  />
                </Show>
              </View>
              <Show
                when={topCardId === cards[index] && startTyping}
                fallback={
                  <AnimatedLottieView
                    autoPlay
                    loop
                    cacheComposition={false}
                    source={require('@lottie/match-recommendation/pov-green-shimmer.json')}
                    style={styles.shimmerLottie}
                  />
                }
              >
                <View style={styles.animatedTextWrap}>
                  <AnimatedText
                    forPovCard
                    containerStyle={styles.animatedContainerStyle}
                    content={cards[index]}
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
      })}
    </View>
  );
};

export default StackCardsSliderView;
