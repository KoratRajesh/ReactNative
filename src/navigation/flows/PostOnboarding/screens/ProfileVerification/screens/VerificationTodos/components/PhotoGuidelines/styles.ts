import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomWrapper: {
    gap: dimensions[5],
  },
  cross: {
    aspectRatio: 1,
    bottom: 4,
    height: 16,
    position: 'absolute',
    right: 4,
  },
  header: {
    color: colors.common.white,
    textAlign: 'center',
  },
  imageRow: {
    flexDirection: 'row',
    gap: 12,
    height: 100,
  },
  imageWrapper: { flex: 1, gap: 12 },
  poseImage: { aspectRatio: 0.82, borderRadius: 8, width: '100%' },
  poseText: { color: colors.common.white, textAlign: 'center' },
  topImage: {
    aspectRatio: 0.93,
    borderRadius: dimensions[3],
    width: 219,
  },
  topWrapper: {
    alignItems: 'center',
    gap: dimensions[5],
  },
  wrapper: {
    gap: dimensions[8],
  },
});

export default styles;
