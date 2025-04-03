import { SharedValue, useAnimatedStyle } from 'react-native-reanimated';

interface Args {
  translationX: SharedValue<number>;
  translationY: SharedValue<number>;
}

const useCardSwipeStyle = ({ translationX, translationY }: Args) => {
  const cardStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translationX.value },
        { translateY: translationY.value },
      ],
    };
  });

  return cardStyle;
};

export default useCardSwipeStyle;
