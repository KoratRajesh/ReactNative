import React, { useCallback, useEffect, useState } from 'react';
import {
  LayoutChangeEvent,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Path } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';

const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  borderRadius?: number;
  strokeWidth?: number;
  duration?: number;
  isAnimated?: boolean;
  gradientColorsStatic?: [string, string, string];
  gradientColorsAnimated?: [string, string];
};

const AnimatedRunningGradientBorder = ({
  children,
  style,
  borderRadius = 20,
  strokeWidth = 2,
  duration = 3000,
  isAnimated = true,
  gradientColorsStatic = ['#1C8E85', '#165A53', '#0B2724'],
  gradientColorsAnimated = ['#E8F8B8', '#305B3F'],
}: Props) => {
  const [layout, setLayout] = useState({ width: 0, height: 0 });
  const rotation = useSharedValue(0);

  useEffect(() => {
    if (isAnimated) {
      rotation.value = withRepeat(
        withTiming(1, {
          duration,
          easing: Easing.linear,
        }),
        -1,
        false
      );
    } else {
      rotation.value = 0;
    }
  }, [duration, isAnimated, rotation]);

  const animatedProps = useAnimatedProps(() => {
    const angle = rotation.value * 2 * Math.PI;
    const x1 = `${50 + 50 * Math.cos(angle)}%`;
    const y1 = `${50 + 50 * Math.sin(angle)}%`;
    const x2 = `${50 + 50 * Math.cos(angle + Math.PI)}%`;
    const y2 = `${50 + 50 * Math.sin(angle + Math.PI)}%`;
    return { x1, y1, x2, y2 };
  });

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setLayout({ width, height });
  }, []);

  const { width, height } = layout;

  const pathData =
    width && height
      ? `
    M ${borderRadius},0
    H ${width - borderRadius}
    A ${borderRadius},${borderRadius} 0 0 1 ${width},${borderRadius}
    V ${height - borderRadius}
    A ${borderRadius},${borderRadius} 0 0 1 ${width - borderRadius},${height}
    H ${borderRadius}
    A ${borderRadius},${borderRadius} 0 0 1 0,${height - borderRadius}
    V ${borderRadius}
    A ${borderRadius},${borderRadius} 0 0 1 ${borderRadius},0
    Z
  `
      : '';

  return (
    <View
      style={[
        style,
        {
          paddingLeft: strokeWidth * 2,
          paddingTop: strokeWidth * 2,
        },
      ]}
      onLayout={onLayout}
    >
      {width > 0 && height > 0 && (
        <Svg
          height={height + strokeWidth * 2}
          style={StyleSheet.absoluteFill}
          width={width + strokeWidth * 2}
        >
          <Defs>
            {isAnimated ? (
              <AnimatedLinearGradient
                animatedProps={animatedProps}
                gradientUnits="userSpaceOnUse"
                id="grad"
              >
                <Stop offset="0%" stopColor={gradientColorsAnimated[0]} />
                <Stop offset="100%" stopColor={gradientColorsAnimated[1]} />
              </AnimatedLinearGradient>
            ) : (
              <LinearGradient id="grad" x1="0%" x2="0%" y1="0%" y2="100%">
                <Stop offset="0%" stopColor={gradientColorsStatic[0]} />
                <Stop offset="50%" stopColor={gradientColorsStatic[1]} />
                <Stop offset="100%" stopColor={gradientColorsStatic[2]} />
              </LinearGradient>
            )}
          </Defs>

          <Path
            d={pathData}
            fill="none"
            stroke="url(#grad)"
            strokeWidth={strokeWidth}
            transform={`translate(${strokeWidth}, ${strokeWidth})`}
          />
        </Svg>
      )}
      <View
        style={{
          borderRadius: Math.max(0, borderRadius - strokeWidth),
          overflow: 'hidden',
        }}
      >
        {children}
      </View>
    </View>
  );
};

export default React.memo(AnimatedRunningGradientBorder);
