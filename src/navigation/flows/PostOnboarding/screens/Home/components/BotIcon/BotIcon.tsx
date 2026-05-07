import Animated, {
  interpolateColor,
  useAnimatedProps,
} from 'react-native-reanimated';
import Svg, { Ellipse, Path } from 'react-native-svg';
import { colors } from '@foundation';
import { useRef } from 'react';

import { TabBarIconProps } from '../types';
import { View } from 'react-native';
// import { useFetchInitData } from '@hooks';
import { useTabBarIconAnimation } from '../../hooks';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

const BotIcon = ({ isActive, theme }: TabBarIconProps) => {
  const mainPathRef = useRef(null); // Ref for main body Path
  const mouthPathRef = useRef(null); // Ref for mouth Path
  const headPathRef = useRef(null); // Ref for head Path
  const leftEyeRef = useRef(null); // Ref for left eye Ellipse
  const rightEyeRef = useRef(null); // Ref for right eye Ellipse
  const earsPathRef = useRef(null); // Ref for ears Path

  const activeAnimation = useTabBarIconAnimation({ isActive });
  // const { data: configData } = useFetchInitData({});
  // const hideAIBotNewTag = useMemo(() => {
  //   return configData?.userAppConfig?.hideAIBotNewTag ?? false;
  // }, [configData?.userAppConfig?.hideAIBotNewTag]);

  const isDark = theme === 'dark';
  const inactiveColor = isDark ? '#95A4B2' : colors.greenShades.gShadesGreen_4;
  const activeColor = isDark ? '#EBFFAF' : colors.primary.yaleBlue;
  const activeFillColor = isDark
    ? colors.common.transparent
    : colors.primary.blueShadesBlue_8;

  const shapeProps = useAnimatedProps(() => {
    return {
      fill: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [colors.common.transparent, activeFillColor]
      ),
      stroke: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [inactiveColor, activeColor]
      ),
    };
  });

  const earProps = useAnimatedProps(() => {
    return {
      fill: interpolateColor(
        activeAnimation.value,
        [0, 1],
        [inactiveColor, activeColor]
      ),
    };
  });

  return (
    <View>
      <Svg fill="none" height={24} viewBox="0 0 24 24" width={24}>
        <AnimatedPath
          ref={mainPathRef}
          animatedProps={shapeProps}
          d="M3.1 12.858a5.26 5.26 0 015.26-5.26h7.28a5.26 5.26 0 015.26 5.26v5.28a5.26 5.26 0 01-5.26 5.26H8.36a5.26 5.26 0 01-5.26-5.26v-5.28z"
          strokeWidth={1.2}
        />
        <AnimatedEllipse
          ref={leftEyeRef}
          animatedProps={earProps}
          cx={8.2}
          cy={14.0414}
          rx={1.2}
          ry={1.6}
        />
        <AnimatedEllipse
          ref={rightEyeRef}
          animatedProps={earProps}
          cx={15.8}
          cy={14.0414}
          rx={1.2}
          ry={1.6}
        />
        <AnimatedPath
          ref={mouthPathRef}
          animatedProps={shapeProps}
          d="M4.093 21.521c6.319 2.14 9.763 2.124 15.72 0"
          strokeWidth={0.744186}
        />
        <AnimatedPath
          ref={headPathRef}
          animatedProps={shapeProps}
          d="M18.4 3.1v0c0 .003 0 .03-.038.085-.041.061-.12.145-.26.243-.279.198-.723.402-1.325.582-1.196.36-2.886.59-4.777.59-1.89 0-3.58-.23-4.777-.59-.603-.18-1.046-.384-1.326-.582a1.042 1.042 0 01-.26-.243C5.6 3.13 5.6 3.103 5.6 3.1h0c0-.004 0-.03.038-.085.041-.061.12-.145.26-.243.279-.198.722-.402 1.325-.582C8.419 1.83 10.109 1.6 12 1.6s3.58.23 4.777.59c.602.18 1.046.384 1.326.582.138.098.217.182.26.243.037.056.037.081.037.085v0z"
          strokeWidth={1.2}
        />
        <AnimatedPath
          ref={earsPathRef}
          animatedProps={earProps}
          d="M20.5 18.998l.043-8 1.694 2.18a3 3 0 01-.041 3.734L20.5 18.998zM3.5 18.998l-.043-8-1.694 2.18a3 3 0 00.041 3.734L3.5 18.998z"
        />
      </Svg>
      {/* <Show when={!hideAIBotNewTag}>
        <View
          style={{
            alignItems: 'center',
            position: 'absolute',
            backgroundColor: colors.greenShades.gShadesGreen_9,
            borderRadius: borderRadii.full,
            paddingHorizontal: 2,
            paddingVertical: 1.5,
            left: 2,
            right: -12,
            top: -6,
          }}
        >
          <View
            style={{
              borderRadius: borderRadii.full,
              backgroundColor: colors.semantics.cinnamonRed,
              paddingHorizontal: 2,
              paddingVertical: 1.5,
            }}
          >
            <StyledText style={{ color: colors.common.white }} variant="c2-m">
              New
            </StyledText>
          </View>
        </View>
      </Show> */}
    </View>
  );
};

export default BotIcon;
