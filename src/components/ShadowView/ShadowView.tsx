import { View, ViewStyle } from 'react-native';

import styles from './styles';
import { borderRadii, colors, dimensions } from '@foundation';

import { Props } from './types';

const ShadowView = ({
  children,
  style,
  shadowOffset = dimensions[2],
  ...props
}: Props) => {
  const { backgroundColor, ...borderRadiusStyles } = getStyleValues(style);

  return (
    <View
      style={[styles.wrapper, style, borderRadiusStyles, { backgroundColor }]}
      {...props}
    >
      {/* Dark overlay */}
      <View style={[styles.darkOverlay, borderRadiusStyles]} />

      {/* Bright overlay */}
      <View
        style={[
          borderRadiusStyles,
          styles.brightOverlay,
          {
            backgroundColor,
            bottom: shadowOffset,
          },
        ]}
      />

      {children}
    </View>
  );
};

const getStyleValues = (style?: ViewStyle) => {
  // Background Color
  const backgroundColor = style?.backgroundColor ?? colors.white;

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

  return {
    backgroundColor,
    borderRadius,
    borderBottomEndRadius,
    borderBottomLeftRadius,
    borderBottomRightRadius,
    borderBottomStartRadius,
    borderTopEndRadius,
    borderTopLeftRadius,
    borderTopRightRadius,
    borderTopStartRadius,
  };
};

export { ShadowView };
