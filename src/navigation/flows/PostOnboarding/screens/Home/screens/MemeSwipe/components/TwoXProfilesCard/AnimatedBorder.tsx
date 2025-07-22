import React, { useEffect, useState } from 'react';
import {
  LayoutChangeEvent,
  StyleSheet,
  View,
  ViewStyle,
  StyleProp,
} from 'react-native';
import Svg, { Defs, LinearGradient, Stop } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withRepeat,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { Path as ReanimatedPath } from 'react-native-svg';

const AnimatedPath = Animated.createAnimatedComponent(ReanimatedPath);

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  borderRadius?: number;
  strokeWidth?: number;
};

const AnimatedRunningGradientBorder = ({
  children,
  style,
  borderRadius = 20,
  strokeWidth = 3,
}: Props) => {
  const [layout, setLayout] = useState({ width: 0, height: 0 });
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeat(withTiming(1, { duration: 3000 }), -1, false);
  }, [progress]);

  const perimeter =
    2 * (layout.width + layout.height - 2 * borderRadius) +
    2 * Math.PI * borderRadius;

  const animatedProps = useAnimatedProps(() => {
    const strokeDashoffset = interpolate(
      progress.value,
      [0, 1],
      [0, perimeter]
    );
    return {
      strokeDashoffset,
    };
  });

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setLayout({ width, height });
  };

  const width = layout.width;
  const height = layout.height;

  const pathData = `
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
  `;

  return (
    <View style={[styles.container, style]} onLayout={handleLayout}>
      {width > 0 && height > 0 && (
        <Svg
          height={height + strokeWidth * 2}
          style={StyleSheet.absoluteFill}
          width={width + strokeWidth * 2}
        >
          <Defs>
            <LinearGradient id="grad" x1="0%" x2="100%" y1="0%" y2="100%">
              <Stop offset="0%" stopColor="#FF4E50" />
              <Stop offset="50%" stopColor="#F9D423" />
              <Stop offset="100%" stopColor="#FF4E50" />
            </LinearGradient>
          </Defs>

          <AnimatedPath
            animatedProps={animatedProps}
            d={pathData}
            fill="none"
            stroke="url(#grad)"
            strokeDasharray={perimeter}
            strokeWidth={strokeWidth}
            transform={`translate(${strokeWidth}, ${strokeWidth})`}
          />
        </Svg>
      )}

      <View style={{ borderRadius, overflow: 'hidden' }}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
});

export default AnimatedRunningGradientBorder;
