import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  chip: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingBottom: dimensions[3],
  },
  onyxText: { color: colors.typography.onyx },
  selectedChipBar: {
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['2xl'],
    bottom: 0,
    height: dimensions[0.5],
    position: 'absolute',
    width: dimensions[25],
  },
  selectedChipText: { color: colors.primary.yaleBlue },
  singleTabWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  unreadIcon: {
    backgroundColor: colors.semantics.cinnamonRed,
    borderRadius: borderRadii['full'],
    height: dimensions[2],
    top: 1,
    width: dimensions[2],
  },
  wrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
});

export default styles;
