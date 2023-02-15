import { useRef } from 'react';
import { Easing, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { dimensions } from '@schmoozedating/oasis/foundation';

const timingConfig = {
  duration: 100,
  easing: Easing.bezierFn(0, 0.55, 0.45, 1),
};

interface Args {
  position: number;
  totalCards: number;
}

const useCardStyle = ({ position, totalCards }: Args) => {
  /**
   * This is kept to avoid flashing due to the first render of background cards (flashing
   * in the sense that card scales down from 1 to 0.9 when mounted).
   */
  const isRenderedOnce = useRef(position <= 1);

  const cardStyle = useAnimatedStyle(() => {
    const isTopCard = position === 0;

    return {
      opacity: isRenderedOnce.current ? 1 : 0,
      transform: [
        {
          scale: withTiming(isTopCard ? 1 : 0.9, timingConfig, (isFinished) => {
            isRenderedOnce.current = isFinished ?? false;
          }),
        },
        {
          translateY: withTiming(isTopCard ? 0 : dimensions[12], timingConfig),
        },
      ],
      zIndex: totalCards - position,
    };
  });

  return cardStyle;
};

export default useCardStyle;
