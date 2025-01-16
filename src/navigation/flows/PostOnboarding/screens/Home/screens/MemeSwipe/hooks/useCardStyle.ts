import { useAnimatedStyle } from 'react-native-reanimated';

interface Args {
  position: number;
  totalCards: number;
}

const useCardStyle = ({ position, totalCards }: Args) => {
  /**
   * This is kept to avoid flashing due to the first render of background cards (flashing
   * in the sense that card scales down from 1 to 0.9 when mounted).
   */

  const cardStyle = useAnimatedStyle(() => {
    return {
      opacity: 1,
      zIndex: totalCards - position,
    };
  });

  return cardStyle;
};

export default useCardStyle;
