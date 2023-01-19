import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  outerShadows,
} from '@foundation';

const styles = StyleSheet.create({
  innerTip: {
    alignSelf: 'center',
    bottom: -dimensions[3] + dimensions['px'],
    position: 'absolute',
  },
  shadow: {
    backgroundColor: colors.black,
    borderRadius: borderRadii['sm'],
    paddingBottom: outerShadows.lg.y,
  },
  textWrapper: {
    borderRadius: borderRadii['sm'],
    borderWidth: borderWidths['thick'],
    padding: dimensions[4],
    position: 'relative',
  },
  tip: {
    alignSelf: 'center',
    bottom: -dimensions[3.5] + dimensions['px'],
    paddingRight: dimensions[1],
    position: 'absolute',
    zIndex: -1,
  },
  wrapper: { paddingBottom: dimensions[3.5] },
});

export default styles;
