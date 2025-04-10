import { AnimatedText, Show } from '@components';
import { View } from 'react-native';
import styles from './styles';
import { useCallback, useEffect, useRef, useState } from 'react';
import AnimatedLottieView from 'lottie-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import * as RN from 'react-native';

const SPACING = 5;
const SCALE_DIFF = 0.05;
const MAX_CARDS = 3;

const StackCardsSliderView = () => {
  const initialCards = [
    {
      title: 'Both of you sleep best when chaos is at bay',
      color: '#10262F',
      id: 1,
    },
    {
      title: 'Both of you believe weekends deserve better plans.',
      color: '#1D4852',
      id: 2,
    },
    {
      title: 'Both of you sleep best when chaos is at bay',
      color: '#22515C',
      id: 3,
    },
  ];
  const progressAnim = useRef(new RN.Animated.Value(100)).current;
  const [cards, setCards] = useState(initialCards);
  const animation = useSharedValue(0);
  const [topCardId, setTopCardId] = useState(initialCards[0].id);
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
    }, 2000);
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
      setTopCardId(updated[0].id);
      setTimeout(() => {
        setStartTyping(true);
      }, 2000);
      return updated;
    });
  }, []);

  const startCycle = useCallback(() => {
    setInterval(() => {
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
    }, 5000);
  }, [animation, moveCardToBack, progressAnim]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      // startCycle();
    }, 2000);
    return () => clearTimeout(timeout);
  }, [startCycle]);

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
  const onTypingDone = () => {};

  return (
    <View style={styles.container}>
      {[0, 1, 2].map((item, index) => (
        <Animated.View
          key={cards[index].title}
          style={[
            styles.card,
            animatedStyles[index],
            { backgroundColor: cards[index].color },
          ]}
        >
          <View style={styles.progressContainer}>
            <Show when={topCardId === cards[index].id && startTyping}>
              <AnimatedLottieView
                autoPlay
                loop={false}
                source={require('@lottie/common/progress.json')}
                style={styles.progressBar}
              />
            </Show>
          </View>
          <Show
            when={topCardId === cards[index].id && startTyping}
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
            <AnimatedText
              content={cards[index].title}
              duration={800}
              style={styles.text}
              variant="h3-i"
              containerStyle={{
                justifyContent: 'center',
                alignItems: 'center',
              }}
              onFinish={onTypingDone}
            />
          </Show>
        </Animated.View>
      ))}
    </View>
  );
};

export default StackCardsSliderView;
