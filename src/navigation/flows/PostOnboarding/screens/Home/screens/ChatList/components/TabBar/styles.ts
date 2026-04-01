import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  chip: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: dimensions[3],
  },
  onyxText: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.lg,
    color: colors.typography.vampireBlack,
    paddingHorizontal: dimensions[2.5],
    paddingVertical: dimensions[1.5],
  },
  selectedChipBar: {
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['2xl'],
    bottom: 0,
    height: dimensions[0.5],
    position: 'absolute',
    width: dimensions[25],
  },
  selectedChipText: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.greenShades.greenDull1,
    borderRadius: borderRadii.lg,
    borderWidth: 1,
    color: colors.greenShades.gShadesGreen_3,
    paddingHorizontal: dimensions[2.5],
    paddingVertical: dimensions[1.5],
  },
  singleTabWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  unreadIcon: {
    backgroundColor: colors.semantics.cinnamonRed,
    borderRadius: borderRadii['full'],
    height: dimensions[2],
    position: 'absolute',
    top: 1,
    width: dimensions[2],
  },
  wrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
});

export default styles;
