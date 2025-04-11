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

const SPACING = 5;
const SCALE_DIFF = 0.05;
const MAX_CARDS = 3;
const cardColors = ['#10262F', '#1D4852', '#22515C'];

const StackCardsSliderView = ({ povDetails, version, onPress }: Props) => {
  const [stopAnimation, setStopAnimation] = useState(false);
  const cycleRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef<AnimatedLottieView>(null);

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
  const [startTyping, setStartTyping] = useState(false);
  const style0 = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: animation.value * ((MAX_CARDS - 1) * SPACING),
        },
        {
          scale: 1 - animation.value * ((MAX_CARDS - 1) * SCALE_DIFF),
        },
      ],
      zIndex: MAX_CARDS,
    };
  });

  const style1 = useAnimatedStyle(() => {
    const offsetY = -SPACING;
    const scale = 1 - SCALE_DIFF;
    return {
      transform: [
        { translateY: offsetY - animation.value * SPACING },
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
        { translateY: offsetY - animation.value * SPACING },
        { scale: scale + animation.value * SCALE_DIFF },
      ],
      zIndex: MAX_CARDS - 2,
    };
  });

  const animatedStyles = [style0, style1, style2];

  useEffect(() => {
    const timeout = setTimeout(() => {
      setStartTyping(true);
    }, 300);
    return () => {
      clearTimeout(timeout);
    };
  }, []);

  const duration = 3000;
  const moveCardToBack = useCallback(() => {
    setCards((prev) => {
      const updated = [...prev];
      const first = updated.shift();
      if (first) updated.push(first);
      setTopCardId(listToRender[0]);
      setTimeout(() => {
        setStartTyping(true);
      }, 2000);
      return updated;
    });
  }, [listToRender]);

  const startCycle = useCallback(() => {
    if (cycleRef.current) return;
    cycleRef.current = setInterval(() => {
      if (stopAnimation) return;
      setStartTyping(false);
      progressAnim.setValue(100); // Reset progress
      RN.Animated.timing(progressAnim, {
        toValue: 0,
        duration: duration,
        useNativeDriver: false,
      }).start();

      animation.value = withTiming(1, { duration: 500 }, () => {
        runOnJS(moveCardToBack)();
        animation.value = 0;
      });
    }, 4000);
  }, [animation, moveCardToBack, progressAnim, stopAnimation]);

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

  // const startCycle = useCallback(() => {
  //   setInterval(() => {
  //     setStartTyping(false);
  //     progressAnim.setValue(100); // Reset progress
  //     RN.Animated.timing(progressAnim, {
  //       toValue: 0,
  //       duration: duration,
  //       useNativeDriver: false,
  //     }).start();

  //     animation.value = withTiming(1, { duration: 500 }, () => {
  //       runOnJS(moveCardToBack)();
  //       animation.value = 0;
  //     });
  //   }, 4000);
  // }, [animation, moveCardToBack, progressAnim]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (cards.length > 1) startCycle();
    }, 1000);
    return () => clearTimeout(timeout);
  }, [cards.length, startCycle]);

  useEffect(() => {
    if (stopAnimation && progressRef.current) {
      progressRef.current.reset(); // Reset to first frame
    }
  }, [stopAnimation]);

  // const cardIndexes = Array.from({ length: cards.length }, (_, i) => i);
  // const animatedStyles = cardIndexes.map((index) =>
  //   useAnimatedStyle(() => {
  //     const offsetY = -index * SPACING;
  //     const scale = 1 - index * SCALE_DIFF;

  //     if (index === 0) {
  //       return {
  //         transform: [
  //           { translateY: animation.value * ((cards.length - 1) * SPACING) },
  //           { scale: 1 - animation.value * ((cards.length - 1) * SCALE_DIFF) },
  //         ],
  //         zIndex: cards.length - index,
  //       };
  //     } else {
  //       return {
  //         transform: [
  //           { translateY: offsetY - animation.value * SPACING },
  //           { scale: scale + animation.value * SCALE_DIFF },
  //         ],
  //         zIndex: cards.length - index - 1,
  //       };
  //     }
  //   })
  // );

  // // Generate all styles up-front to avoid hook-in-loop
  // const stylesArray = cards.map((_, index) => {
  //   return useAnimatedStyle(() => {
  //     const offsetY = -index * SPACING;
  //     const scale = 1 - index * SCALE_DIFF;

  //     if (index === 0) {
  //       // Top card animating to the back
  //       return {
  //         transform: [
  //           { translateY: animation.value * ((cards.length - 1) * SPACING) },
  //           { scale: 1 - animation.value * ((cards.length - 1) * SCALE_DIFF) },
  //         ],
  //         zIndex: cards.length - index,
  //       };
  //     } else {
  //       return {
  //         transform: [
  //           { translateY: offsetY - animation.value * SPACING },
  //           { scale: scale + animation.value * SCALE_DIFF },
  //         ],
  //         zIndex: cards.length - index - 1,
  //       };
  //     }
  //   });
  // });

  const cardIndices =
    cards.length > 2
      ? [0, 1, 2]
      : cards.length === 2
      ? [0, 1]
      : cards.length === 1
      ? [0]
      : [];

  return (
    <View style={styles.container}>
      {cardIndices.map((index) => (
        <Animated.View
          key={cards[index]}
          style={[animatedStyles[index], { height: 100, width: '100%' }]}
        >
          <Pressable
            style={[styles.card, { backgroundColor: cardColors[index] }]}
            onLongPress={() => setStopAnimation(true)}
            onPress={() => onPress(index)}
            onPressOut={() => setStopAnimation(false)}
          >
            <View style={styles.progressContainer}>
              <Show
                when={
                  cards.length > 1 && topCardId === cards[index] && startTyping
                }
              >
                <AnimatedLottieView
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
                  ref={progressRef}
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
                  containerStyle={styles.animatedContainerStyle}
                  content={cards[index]}
                  duration={500}
                  reset={stopAnimation}
                  style={styles.text}
                  variant="h3-i"
                  // onFinish={onTypingDone}
                  play={
                    !stopAnimation && topCardId === cards[index] && startTyping
                  }
                />
              </View>
            </Show>
          </Pressable>
        </Animated.View>
      ))}
    </View>
  );
};

export default StackCardsSliderView;
