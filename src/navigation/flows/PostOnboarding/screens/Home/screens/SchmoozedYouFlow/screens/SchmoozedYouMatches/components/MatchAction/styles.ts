import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomRadius: {
    borderBottomLeftRadius: dimensions[3],
    borderBottomRightRadius: dimensions[3],
    overflow: 'hidden',
  },
  complimentHeight: { minHeight: dimensions[14] },
  matchAction: {
    alignItems: 'center',
    backgroundColor: colors.common.transparent,
    borderTopLeftRadius: dimensions[3],
    borderTopRightRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[2],
  },
  matchActionImage: { aspectRatio: 1, height: dimensions[5] },
  superlikePadding: { paddingVertical: dimensions[3] },
  thunder: {
    height: dimensions[7],
    opacity: 0.6,
    position: 'absolute',
    right: 4,
    width: dimensions[5],
  },
});

export default styles;
