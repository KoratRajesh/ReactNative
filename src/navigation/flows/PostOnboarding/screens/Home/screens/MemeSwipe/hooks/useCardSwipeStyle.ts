import { SharedValue, useAnimatedStyle } from 'react-native-reanimated';

interface Args {
  horizontalBoundary: number;
  translationX: SharedValue<number>;
  translationY: SharedValue<number>;
}

const useCardSwipeStyle = ({
  translationX,
  translationY,
  horizontalBoundary,
}: Args) => {
  const cardStyle = useAnimatedStyle(() => {
    const degreeOfRotation =
      13 *
      (Math.min(translationX.value, horizontalBoundary) / horizontalBoundary);

    return {
      transform: [
        { translateX: translationX.value },
        { translateY: translationY.value },
        { rotate: `${degreeOfRotation}deg` },
      ],
    };
  });

  return cardStyle;
};

export default useCardSwipeStyle;
