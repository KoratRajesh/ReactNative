import { StyleSheet, View, ViewStyle } from 'react-native';

import styles from './styles';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

import type { Props } from './types';

const InnerShadowView = ({
  children,
  style,
  shadowOffset = {
    x: 0,
    y: dimensions[2],
  },
  ...props
}: Props) => {
  const { backgroundColor, outerWrapperRadiusStyles, innerRadiusStyles } =
    getStyleValues(StyleSheet.flatten(style));

  const showShadow = shadowOffset.x !== 0 || shadowOffset.y !== 0;

  return (
    <View
      style={[
        styles.wrapper,
        style,
        outerWrapperRadiusStyles,
        { backgroundColor },
      ]}
      {...props}
    >
      {showShadow ? (
        <>
          {/* Dark overlay */}
          <View style={[styles.darkOverlay, innerRadiusStyles]} />

          {/* Bright overlay */}
          <View
            style={[
              innerRadiusStyles,
              styles.brightOverlay,
              {
                backgroundColor,
                bottom: shadowOffset.y,
                right: shadowOffset.x,
              },
            ]}
          />
        </>
      ) : null}

      {children}
    </View>
  );
};

const getStyleValues = (style?: ViewStyle) => {
  // Background Color
  const backgroundColor = style?.backgroundColor ?? colors.common.white;

  // Border Radius
  const defaultRadius = borderRadii.lg;
  const borderRadius = style?.borderRadius ?? defaultRadius;

  const borderBottomEndRadius = style?.borderBottomEndRadius ?? borderRadius;
  const borderBottomLeftRadius = style?.borderBottomLeftRadius ?? borderRadius;
  const borderBottomRightRadius =
    style?.borderBottomRightRadius ?? borderRadius;
  const borderBottomStartRadius =
    style?.borderBottomStartRadius ?? borderRadius;

  const borderTopEndRadius = style?.borderTopEndRadius ?? borderRadius;
  const borderTopLeftRadius = style?.borderTopLeftRadius ?? borderRadius;
  const borderTopRightRadius = style?.borderTopRightRadius ?? borderRadius;
  const borderTopStartRadius = style?.borderTopStartRadius ?? borderRadius;

  // Border Width
  const defaultBorderWidth = borderWidths.normal;
  const borderWidth = style?.borderWidth ?? defaultBorderWidth;

  const numBorderRadius = Number(borderRadius) || 0;
  const numBorderWidth = Number(borderWidth) || 0;

  return {
    backgroundColor,
    outerWrapperRadiusStyles: {
      borderRadius,
      borderBottomEndRadius,
      borderBottomLeftRadius,
      borderBottomRightRadius,
      borderBottomStartRadius,
      borderTopEndRadius,
      borderTopLeftRadius,
      borderTopRightRadius,
      borderTopStartRadius,
      borderWidth,
    },
    innerRadiusStyles: {
      borderRadius: Math.max(0, numBorderRadius - numBorderWidth),
      borderBottomEndRadius: Math.max(
        0,
        (Number(borderBottomEndRadius) || numBorderRadius) - numBorderWidth
      ),
      borderBottomLeftRadius: Math.max(
        0,
        (Number(borderBottomLeftRadius) || numBorderRadius) - numBorderWidth
      ),
      borderBottomRightRadius: Math.max(
        0,
        (Number(borderBottomRightRadius) || numBorderRadius) - numBorderWidth
      ),
      borderBottomStartRadius: Math.max(
        0,
        (Number(borderBottomStartRadius) || numBorderRadius) - numBorderWidth
      ),
      borderTopEndRadius: Math.max(
        0,
        (Number(borderTopEndRadius) || numBorderRadius) - numBorderWidth
      ),
      borderTopLeftRadius: Math.max(
        0,
        (Number(borderTopLeftRadius) || numBorderRadius) - numBorderWidth
      ),
      borderTopRightRadius: Math.max(
        0,
        (Number(borderTopRightRadius) || numBorderRadius) - numBorderWidth
      ),
      borderTopStartRadius: Math.max(
        0,
        (Number(borderTopStartRadius) || numBorderRadius) - numBorderWidth
      ),
    },
  };
};

export default InnerShadowView;
