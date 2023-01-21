import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  neumorphicShadows,
} from '@foundation';

const BORDER_RADIUS = borderRadii.sm;
const BORDER_WIDTH = borderWidths.thick;

const styles = StyleSheet.create({
  contentWrapper: {
    alignItems: 'center',
    borderRadius: BORDER_RADIUS - BORDER_WIDTH,
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  innerWrapper: { padding: BORDER_WIDTH },
  outerShadowLight: {
    borderColor: colors.chillGrey3,
    borderRadius: BORDER_RADIUS,
    borderWidth: BORDER_WIDTH,
    height: '100%',
    position: 'relative',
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
    height: dimensions[11],
    overflow: 'visible',
    shadowColor: neumorphicShadows.outerDark.color,
    shadowRadius: neumorphicShadows.outerDark.radius,
  },
});

export default styles;
