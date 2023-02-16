import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  neumorphicShadows,
} from '@foundation';

const BORDER_RADIUS = borderRadii.sm;
const BORDER_WIDTH = borderWidths.normal;

const styles = StyleSheet.create({
  contentWrapper: {
    alignItems: 'center',
    backgroundColor: colors.transparent,
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  innerContentWrapper: {
    height: '100%',
    overflow: 'hidden',
    position: 'relative',
  },
  innerShadow: {
    backgroundColor: colors.neumGrey1,
    borderRadius: BORDER_RADIUS - BORDER_WIDTH,
    bottom: 0,
    position: 'absolute',
    right: 0,
    shadowColor: colors.neumGrey1,
    shadowRadius: neumorphicShadows.inner.radius,
  },
  innerShadowOne: {
    shadowOffset: {
      height: -neumorphicShadows.inner.y,
      width: -neumorphicShadows.inner.x,
    },
  },
  innerShadowThree: {
    shadowOffset: {
      height: -neumorphicShadows.inner.y,
      width: 0,
    },
  },
  innerShadowTwo: {
    shadowOffset: {
      height: 0,
      width: -neumorphicShadows.inner.x,
    },
  },
  outerShadowLight: {
    backgroundColor: colors.neumGrey3,
    borderColor: colors.neumGrey2,
    borderRadius: borderRadii.sm,
    borderWidth: BORDER_WIDTH,
    height: '100%',
    shadowColor: neumorphicShadows.outerLight.color,
    shadowOffset: {
      height: neumorphicShadows.outerLight.y,
      width: neumorphicShadows.outerLight.x,
    },
    shadowOpacity: neumorphicShadows.outerLight.opacity,
    shadowRadius: neumorphicShadows.outerLight.radius,
  },
  wrapper: {
    backgroundColor: colors.neumGrey1,
    borderRadius: BORDER_RADIUS,
    flex: 1,
    height: dimensions[11],
    overflow: 'visible',
    shadowColor: neumorphicShadows.outerDark.color,
    shadowRadius: neumorphicShadows.outerDark.radius,
  },
});

export default styles;
