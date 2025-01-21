import { SharedValue, useAnimatedStyle } from 'react-native-reanimated';

interface Args {
  doubleTapOffsetY: SharedValue<number>;
}

const useCardDoubleTapStyle = ({ doubleTapOffsetY }: Args) => {
  const cardStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: doubleTapOffsetY.value }],
    };
  });

  return cardStyle;
};

export default useCardDoubleTapStyle;
