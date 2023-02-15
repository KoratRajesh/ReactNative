import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';
import { colors, dimensions } from '@schmoozedating/oasis/foundation';

import styles from './styles';

import { Props } from './types';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const Rings = ({
  innerRingColor = colors.aquamarineGreen,
  middleRingColor = colors.lilacPurple,
  outerRingColor = colors.comicYellow,
  progress,
  width = dimensions[44],
}: Props) => {
  const outerBorderProps = useAnimatedProps(() => {
    return {
      opacity: progress.value / 100,
      r: Math.min(93.5, progress.value),
      strokeDashoffset: 1000 - 6 * progress.value,
    };
  });

  const middleOuterBorderProps = useAnimatedProps(() => {
    return {
      opacity: progress.value / 100,
      r: Math.min(80.5, progress.value),
      strokeDashoffset: 1000 - 5.1 * progress.value,
    };
  });

  const middleInnerBorderProps = useAnimatedProps(() => {
    return {
      opacity: progress.value / 100,
      r: Math.min(67, progress.value),
      strokeDashoffset: 1000 - 4.3 * progress.value,
    };
  });

  const innerBorderProps = useAnimatedProps(() => {
    return {
      opacity: progress.value / 100,
      r: Math.min(54.5, progress.value),
      strokeDashoffset: 1000 - 3.5 * progress.value,
    };
  });

  const outerRingProps = useAnimatedProps(() => {
    return {
      opacity: progress.value / 100,
      r: Math.min(87.25, progress.value),
      strokeDashoffset: 1000 - 5.5 * progress.value,
    };
  });

  const middleRingProps = useAnimatedProps(() => {
    return {
      opacity: progress.value / 100,
      r: Math.min(73.75, progress.value),
      strokeDashoffset: 1000 - 4.7 * progress.value,
    };
  });

  const innerRingProps = useAnimatedProps(() => {
    return {
      opacity: progress.value / 100,
      r: Math.min(60.75, progress.value),
      strokeDashoffset: 1000 - 4.1 * progress.value,
    };
  });

  return (
    <View style={[styles.wrapper, { width }]}>
      <Svg fill="none" height="100%" viewBox="0 0 190 190" width="100%">
        <AnimatedCircle
          animatedProps={outerBorderProps}
          cx={95}
          cy={95}
          stroke="#000"
          strokeWidth={3}
        />
        <AnimatedCircle
          animatedProps={outerRingProps}
          cx={95}
          cy={95}
          stroke={outerRingColor}
          strokeWidth={10.5}
        />
        <AnimatedCircle
          animatedProps={middleOuterBorderProps}
          cx={95}
          cy={95}
          stroke="#000"
          strokeWidth={3}
        />
        <AnimatedCircle
          animatedProps={middleRingProps}
          cx={95}
          cy={95}
          stroke={middleRingColor}
          strokeWidth={10.5}
        />
        <AnimatedCircle
          animatedProps={middleInnerBorderProps}
          cx={95}
          cy={95}
          stroke="#000"
          strokeWidth={3}
        />
        <AnimatedCircle
          animatedProps={innerRingProps}
          cx={95}
          cy={95}
          stroke={innerRingColor}
          strokeWidth={9.5}
        />
        <AnimatedCircle
          animatedProps={innerBorderProps}
          cx={95}
          cy={95}
          stroke="#000"
          strokeWidth={3}
        />
      </Svg>
    </View>
  );
};

export default Rings;
