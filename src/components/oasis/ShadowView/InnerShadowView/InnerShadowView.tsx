import { View, ViewStyle } from 'react-native';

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
    getStyleValues(style);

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

      {children}
    </View>
  );
};

const getStyleValues = (style?: ViewStyle) => {
  // Background Color
  const backgroundColor =
    style?.backgroundColor ?? colors._newColors.common.white;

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
      borderRadius: borderRadius - borderWidth,
      borderBottomEndRadius: borderBottomEndRadius - borderWidth,
      borderBottomLeftRadius: borderBottomLeftRadius - borderWidth,
      borderBottomRightRadius: borderBottomRightRadius - borderWidth,
      borderBottomStartRadius: borderBottomStartRadius - borderWidth,
      borderTopEndRadius: borderTopEndRadius - borderWidth,
      borderTopLeftRadius: borderTopLeftRadius - borderWidth,
      borderTopRightRadius: borderTopRightRadius - borderWidth,
      borderTopStartRadius: borderTopStartRadius - borderWidth,
    },
  };
};

export default InnerShadowView;
