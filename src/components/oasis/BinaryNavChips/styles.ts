import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  background: {
    backgroundColor: colors.titanPurple,
    borderRadius: borderRadii['3xl'],
    bottom: -dimensions[2],
    left: -dimensions[2],
    position: 'absolute',
    right: -dimensions[2],
    top: -dimensions[2],
  },
  chip: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.philippineGray,
    borderRadius: borderRadii['lg'],
    borderWidth: borderWidths['thicker'],
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[1],
    height: '100%',
    justifyContent: 'center',
  },
  innerWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
    height: dimensions[9],
  },
  selectedChip: {
    backgroundColor: colors.lilacPurple,
    borderColor: colors.trexPurple,
  },
  selectedChipText: { color: colors.white },
  unselectedChipDot: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.red,
    borderRadius: borderRadii['full'],
    height: dimensions[1],
  },
});

export default styles;
