import Svg, { Path, Circle, Ellipse } from 'react-native-svg';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedProps,
} from 'react-native-reanimated';

import { useTabBarIconAnimation } from '../../hooks';

import { animatedIconPropAdapter } from '@utils';

import { colors } from '@foundation';

import type { TabBarIconProps } from '../types';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);
const AnimatedPath = Animated.createAnimatedComponent(Path);

const fillGreenColor = colors._newColors.background.tidalGreen;
const fillBlueColor = colors._newColors.primary.blueShadesBlue_8;

const strokeGreenColor = colors._newColors.greenShades.gShadesGreen_4;
const strokeBlueColor = colors._newColors.primary.yaleBlue;

const FaceIcon = ({ isActive }: TabBarIconProps) => {
  const activeAnimation = useTabBarIconAnimation({ isActive });
  const faceColorProps = useAnimatedProps(
    () => {
      return {
        fill: interpolateColor(
          activeAnimation.value,
          [0, 1],
          [fillGreenColor, fillBlueColor]
        ),
        stroke: interpolateColor(
          activeAnimation.value,
          [0, 1],
          [strokeGreenColor, strokeBlueColor]
        ),
      };
    },
    [],
    animatedIconPropAdapter
  );

  const eyeProps = useAnimatedProps(() => {
    return {
      cy: interpolate(activeAnimation.value, [0, 1], [10, 9.5]),
      ry: interpolate(activeAnimation.value, [0, 1], [2, 1.5]),
    };
  });

  const smileProps = useAnimatedProps(
    () => {
      return {
        fill: interpolateColor(
          activeAnimation.value,
          [0, 1],
          [colors._newColors.common.transparent, colors._newColors.common.white]
        ),
        stroke: interpolateColor(
          activeAnimation.value,
          [0, 1],
          [strokeGreenColor, colors._newColors.primary.yaleBlue]
        ),
      };
    },
    [],
    animatedIconPropAdapter
  );

  return (
    <Svg fill="none" height={24} width={24}>
      <AnimatedCircle
        animatedProps={faceColorProps}
        cx={12}
        cy={12}
        r={11.4}
        strokeWidth={1.2}
      />
      <AnimatedEllipse
        animatedProps={eyeProps}
        cx={7.5}
        fill={!isActive ? strokeGreenColor : colors._newColors.primary.yaleBlue}
        rx={1.5}
      />
      <AnimatedEllipse
        animatedProps={eyeProps}
        cx={16.5}
        fill={!isActive ? strokeGreenColor : colors._newColors.primary.yaleBlue}
        rx={1.5}
      />
      <AnimatedPath
        animatedProps={smileProps}
        stroke="#000"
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
