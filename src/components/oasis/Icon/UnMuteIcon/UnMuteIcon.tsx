import { ColorValue, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { Props } from '../types';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const MuteIcon = ({ color, size = dimensions[4], fillColor }: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
        <Show fallback={<AnimatedIconPath />} when={!!color}>
          <IconPath color={color} fillColor={fillColor} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPath = ({
  color = colors._newColors.typography.vampireBlack,
  fillColor,
}: {
  color?: ColorValue;
  fillColor?: ColorValue;
}) => {
  return (
    <>
      <Path
        d="M6.5 15.5l4.451 4.451c.756.756 2.049.221 2.049-.848v-5.19L6 7.5l-.5.5H3a1 1 0 00-1 1v5.5a1 1 0 001 1h3.5z"
        fill={fillColor}
        stroke={color}
        strokeWidth={1.59998}
      />
      <Path
        d="M7.5 5l6.3 6.112V3.74c0-1.746-2.08-2.653-3.36-1.466L7.818 4.705 7.5 5z"
        fill={fillColor}
      />
      <Path
        d="M16.664 8c1.879 3.092 1.84 5.072 0 8.145"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.59998}
      />
      <Path
        d="M19.943 5.489c3.104 4.712 3.032 7.336 0 12.023"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.39998}
      />
      <Path
        d="M2.4 3l17 17"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.6}
      />
    </>
  );
};

const AnimatedIconPath = () => {
  const animatedColor = useAnimatedIconColor();
  const animatedProps = useAnimatedProps(
    () => ({ stroke: animatedColor.value }),
    [],
    animatedIconPropAdapter
  );

  return (
    <>
      <AnimatedPath
        animatedProps={animatedProps}
        d="M6.5 15.5l4.451 4.451c.756.756 2.049.221 2.049-.848v-5.19L6 7.5l-.5.5H3a1 1 0 00-1 1v5.5a1 1 0 001 1h3.5z"
        strokeWidth={1.59998}
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M7.5 5l6.3 6.112V3.74c0-1.746-2.08-2.653-3.36-1.466L7.818 4.705 7.5 5z"
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M16.664 8c1.879 3.092 1.84 5.072 0 8.145"
        strokeLinecap="round"
        strokeWidth={1.59998}
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M19.943 5.489c3.104 4.712 3.032 7.336 0 12.023"
        strokeLinecap="round"
        strokeWidth={1.39998}
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M2.4 3l17 17"
        strokeLinecap="round"
        strokeWidth={1.6}
      />
    </>
  );
};

export default MuteIcon;
