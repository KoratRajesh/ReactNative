import { Dimensions, View } from 'react-native';
import { dimensions } from '@foundation';
import Animated, {
  Extrapolate,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';

import type { PaginationProps } from './types';
import { styles } from './styles';

const Pagination = (props: PaginationProps) => {
  const { animValue, index, length } = props;
  const n = length;
  const width =
    (Dimensions.get('screen').width - dimensions[20] - (n - 1) * 8) / n;

  const animStyle = useAnimatedStyle(() => {
    let inputRange = [index - 1, index, index + 1];
    let outputRange = [-width, 0, width];

    if (index === 0 && animValue?.value > length - 1) {
      inputRange = [length - 1, length, length + 1];
      outputRange = [-width, 0, width];
    }

    return {
      transform: [
        {
          translateX: interpolate(
            animValue?.value,
            inputRange,
            outputRange,
            Extrapolate.CLAMP
          ),
        },
      ],
    };
  }, [animValue, index, length]);
  return (
    <View style={[styles.container, { width }]}>
      <Animated.View style={[styles.innerWrapper, animStyle, { width }]} />
    </View>
  );
};

export default Pagination;
