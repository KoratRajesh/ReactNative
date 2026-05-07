import Svg, { Path, Circle, Ellipse } from 'react-native-svg';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedProps,
} from 'react-native-reanimated';
import { useRef } from 'react';

import { useTabBarIconAnimation } from '../../hooks';
import { colors } from '@foundation';

import type { TabBarIconProps } from '../types';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);
const AnimatedPath = Animated.createAnimatedComponent(Path);

const fillColor = colors.common.transparent;
const fillBlueColor = colors.primary.blueShadesBlue_8;

const strokeGreenColor = colors.greenShades.gShadesGreen_4;
const strokeBlueColor = colors.primary.yaleBlue;

const FaceIcon = ({ isActive, theme }: TabBarIconProps) => {
  const circleRef = useRef(null); // Ref for AnimatedCircle
  const ellipseLeftRef = useRef(null); // Ref for left eye Ellipse
  const ellipseRightRef = useRef(null); // Ref for right eye Ellipse
  const pathRef = useRef(null); // Ref for AnimatedPath

  const activeAnimation = useTabBarIconAnimation({ isActive });
  const isDark = theme === 'dark';

  const inactiveColor = isDark ? '#95A4B2' : strokeGreenColor;
  const activeColor = isDark ? '#EBFFAF' : strokeBlueColor;
  const activeFillColor = isDark ? colors.common.transparent : fillBlueColor;

  const faceColorProps = useAnimatedProps(() => {
    return {
      fill: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [fillColor, activeFillColor]
      ),
      stroke: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [inactiveColor, activeColor]
      ),
    };
  });

  const eyeProps = useAnimatedProps(() => {
    return {
      cy: interpolate(activeAnimation.value, [0, 1], [10, 9.5]),
      ry: interpolate(activeAnimation.value, [0, 1], [2, 1.5]),
    };
  });

  const smileProps = useAnimatedProps(() => {
    return {
      fill: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [
          colors.common.transparent,
          isDark ? colors.common.transparent : colors.common.white,
        ]
      ),
      stroke: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [inactiveColor, activeColor]
      ),
    };
  });

  return (
    <Svg fill="none" height={24} width={24}>
      <AnimatedCircle
        ref={circleRef}
        animatedProps={faceColorProps}
        cx={12}
        cy={12}
        r={11.4}
        strokeWidth={1.2}
      />
      <AnimatedEllipse
        ref={ellipseLeftRef}
        animatedProps={eyeProps}
        cx={7.5}
        fill={!isActive ? inactiveColor : activeColor}
        rx={1.5}
      />
      <AnimatedEllipse
        ref={ellipseRightRef}
        animatedProps={eyeProps}
        cx={16.5}
        fill={!isActive ? inactiveColor : activeColor}
        rx={1.5}
      />
      <AnimatedPath
        ref={pathRef}
        animatedProps={smileProps}
        strokeLinecap={isActive ? undefined : 'round'}
        strokeWidth={1.2}
        d={
          isActive
            ? 'M17.962 15.932c-3.44 4.93-8.99 4.924-11.974-.018-.092-.152.05-.334.221-.288 3.976 1.049 7.615 1.01 11.54.007.177-.045.318.15.213.3Z'
            : 'M6 16c3.103 4 8.477 4 12 0'
        }
      />
    </Svg>
  );
};

export default FaceIcon;
