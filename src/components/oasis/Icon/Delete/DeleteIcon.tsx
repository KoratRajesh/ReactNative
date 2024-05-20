import { View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions, stroke } from '@foundation';

import type { AnimatedIconPathsProps, IconPathsProps, Props } from './types';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const DeleteIcon = ({
  color,
  size = dimensions[4],
  fillColor = colors._newColors.common.white,
  strokeWidth = 1.6,
}: Props) => {
  return (
    <View style={{ aspectRatio: 20 / 20, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 25 24" width="100%">
        <G
          clipPath="url(#clip0_1454_30059)"
          stroke="#fff"
          strokeLinecap="round"
          strokeWidth={strokeWidth}
        >
          <Show
            fallback={<AnimatedIconPaths fillColor={fillColor} />}
            when={!!color}
          >
            <IconPaths
              color={color}
              fillColor={fillColor}
              strokeWidth={strokeWidth}
            />
          </Show>
        </G>
        <Defs>
          <ClipPath id="clip0_1454_30059">
            <Path
              d="M0 0H21.0002V21.0002H0z"
              strokeWidth={strokeWidth}
              transform="translate(1.75 1.5)"
            />
          </ClipPath>
        </Defs>
      </Svg>
    </View>
  );
};

const IconPaths = ({
  color = colors._newColors.typography.vampireBlack,
  fillColor = colors._newColors.common.white,
  strokeWidth = 2.4,
}: IconPathsProps) => {
  return (
    <>
      <Path
        d="M2.875 7.117h18.75"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={strokeWidth}
      />
      <Path
        d="M18.985 7.117H5.51l-.096 1.745a49.137 49.137 0 00.468 10.002 2.948 2.948 0 002.916 2.511H15.7c1.46 0 2.7-1.068 2.916-2.511.495-3.309.653-6.66.468-10.002l-.096-1.745h-.003z"
        fill={fillColor}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
      />
      <Path
        d="M8.503 7.117V6.37a3.744 3.744 0 017.488 0v.75M10 11.128v6.207M14.492 11.128v6.207"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
      />
    </>
  );
};

const AnimatedIconPaths = ({
  fillColor = colors._newColors.common.white,
}: AnimatedIconPathsProps) => {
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
        d="M2.875 7.117h18.75"
        strokeLinecap="round"
        strokeWidth={stroke['md']}
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M18.985 7.117H5.51l-.096 1.745a49.137 49.137 0 00.468 10.002 2.948 2.948 0 002.916 2.511H15.7c1.46 0 2.7-1.068 2.916-2.511.495-3.309.653-6.66.468-10.002l-.096-1.745h-.003z"
        fill={fillColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={stroke['md']}
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M8.503 7.117V6.37a3.744 3.744 0 017.488 0v.75M10 11.128v6.207M14.492 11.128v6.207"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={stroke['md']}
      />
    </>
  );
};

export default DeleteIcon;
