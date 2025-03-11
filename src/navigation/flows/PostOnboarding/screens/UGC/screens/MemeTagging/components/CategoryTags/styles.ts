import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addChip: { maxWidth: dimensions[26] },
  addTag: {
    color: colors.common.white,
  },
  addTagButton: {
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[1],
    padding: dimensions[2],
  },
  chipWrapper: { flexDirection: 'row', flexWrap: 'wrap', gap: dimensions[3] },
  insideWrap: { gap: 4 },
  wrapper: {
    gap: dimensions[5],
  },
});

export default styles;
