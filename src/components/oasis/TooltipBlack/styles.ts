import { StyleSheet } from 'react-native';
import { borderRadii, borderWidths, dimensions } from '@foundation';

const OUTER_RADIUS = borderRadii['full'];
const BORDER_WIDTH = borderWidths['thicker'];

const styles = StyleSheet.create({
  bottomTipWrapper: {
    bottom: -12,
    transform: [{ translateY: -BORDER_WIDTH }],
  },
  contentWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
  },
  innerWrapper: {
    borderRadius: OUTER_RADIUS - BORDER_WIDTH,
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  tipWrapper: {
    position: 'absolute',
  },
  topTipWrapper: {
    bottom: '100%',
    transform: [{ translateY: BORDER_WIDTH }],
  },
  wrapper: {
    alignSelf: 'flex-start',
    borderRadius: OUTER_RADIUS,
    minWidth: dimensions[40],
    overflow: 'visible',
  },
});

export default styles;
