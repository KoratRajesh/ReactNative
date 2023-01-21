import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { borderWidths, dimensions } from '@foundation';
import styles from './styles';

import { Props } from './types';

const DEFAULT_SHADOW_OFFSET_X = dimensions[0];
const DEFAULT_SHADOW_OFFSET_Y = dimensions[2];

const BORDER_WIDTH = borderWidths.thicker;

/**
 *
 * TL;DR: Do not use in any other component except `Button`.
 *
 * A modified (code) snapshot of the ShadowView component.
 *
 * Meant for use in Button component only. The implementation of this component is
 * completely based on how the Button component is structured and is meant to support
 * animations in Button.
 *
 * Do not modify its internals for purposes other than supporting any cases related to
 * Button component.
 *
 */
const AnimatedShadowView = ({
  animatedBackgroundStyle,
  children,
  otherAnimatedStyles,
  shadowOffset,
  style,
  borderRadius,
  ...props
}: Props) => {
  const borderBottomRadiusStyle = {
    borderBottomEndRadius: borderRadius,
    borderBottomLeftRadius: borderRadius,
    borderBottomRightRadius: borderRadius,
    borderBottomStartRadius: borderRadius,
  };

  const animatedShadowStyle = useAnimatedStyle(() => {
    /**
     * Border width is reduced from the source offset because the source values are based
     * on Figma which includes border width as well. For example, a box with a border of 2
     * and a shadow offset (Y) value of 10 means that the actual inner shadow is
     * 8 (based on 10 - 2). This is because in Figma, shadows are drawn from the outer
     * edge and inner shadows will overlap with border as well.
     */
    const shadowOffsetX =
      (shadowOffset?.value.x ?? DEFAULT_SHADOW_OFFSET_X) - BORDER_WIDTH;
    const shadowOffsetY =
      (shadowOffset?.value.y ?? DEFAULT_SHADOW_OFFSET_Y) - BORDER_WIDTH;

    return {
      bottom: Math.max(shadowOffsetY, 0),
      right: Math.max(shadowOffsetX, 0),
    };
  });

  return (
    <Animated.View
      style={[
        styles.wrapper,
        style,
        animatedBackgroundStyle,
        otherAnimatedStyles,
        { borderRadius, borderWidth: BORDER_WIDTH },
      ]}
      {...props}
    >
      {/* Dark overlay */}
      <Animated.View style={styles.darkOverlay} />

      {/* Bright overlay */}
      <Animated.View
        style={[
          styles.brightOverlay,
          borderBottomRadiusStyle,
          animatedBackgroundStyle,
          animatedShadowStyle,
        ]}
      />

      {children}
    </Animated.View>
  );
};

export default AnimatedShadowView;
