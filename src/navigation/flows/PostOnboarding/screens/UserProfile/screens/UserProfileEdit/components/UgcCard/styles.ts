import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  creatorImage: { borderRadius: borderRadii.full, height: 60, width: 72 },
  innerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[4],
  },
  leaves: {
    height: dimensions[5],
    width: dimensions[2],
  },
  normieImage: { aspectRatio: 1, borderRadius: borderRadii.full, height: 56 },
  titleView: { flexDirection: 'row' },
  wrapper: {
    backgroundColor: colors.white,
    borderRadius: dimensions[5],
    gap: dimensions[4],
    padding: dimensions[4],
  },
});

export default styles;
