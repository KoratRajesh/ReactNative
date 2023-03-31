import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const OUTER_RADIUS = borderRadii['md'];
const BORDER_WIDTH = borderWidths['thicker'];

const styles = StyleSheet.create({
  bottomTipWrapper: {
    top: '100%',
    transform: [{ translateY: -BORDER_WIDTH }],
  },
  headingWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  innerWrapper: {
    alignItems: 'center',
    borderRadius: OUTER_RADIUS - BORDER_WIDTH,
    gap: dimensions[1],
    margin: BORDER_WIDTH,
    padding: dimensions[3],
  },
  tipWrapper: { position: 'absolute' },
  topTipWrapper: {
    bottom: '100%',
    transform: [{ translateY: BORDER_WIDTH }, { rotateX: '180deg' }],
  },
  wrapper: {
    alignSelf: 'flex-start',
    backgroundColor: colors.black,
    borderRadius: OUTER_RADIUS,
    maxWidth: dimensions[56],
    minWidth: dimensions[40],
    overflow: 'visible',
  },
});

export default styles;
