import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, dimensions } from '@foundation';

const OUTER_RADIUS = borderRadii['md'];
const BORDER_WIDTH = borderWidths['thicker'];

const styles = StyleSheet.create({
  bottomTipWrapper: {
    bottom: -12,
    flex: 2,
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
    paddingHorizontal: dimensions[3],
  },
  tipImage: {
    height: dimensions[4],
    width: dimensions[4],
  },
  tipWrapper: { position: 'absolute' },
  topTipWrapper: {
    bottom: '100%',
    transform: [{ translateY: BORDER_WIDTH }, { rotateX: '180deg' }],
  },
  wrapper: {
    alignSelf: 'flex-start',
    borderRadius: OUTER_RADIUS,
    minWidth: dimensions[40],
    overflow: 'visible',
  },
});

export default styles;
