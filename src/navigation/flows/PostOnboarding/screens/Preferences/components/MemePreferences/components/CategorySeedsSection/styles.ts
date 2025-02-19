import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, borderWidths } from '@foundation';

const styles = StyleSheet.create({
  chipText: {
    color: colors.typography.onyx,
  },
  chipWrapper: {
    alignItems: 'center',
    backgroundColor: colors.background.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['normal'],
    justifyContent: 'center',
    padding: dimensions[2],
  },
  rowList: { flexDirection: 'row', flexWrap: 'wrap', gap: dimensions[3] },
  selectedChip: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.divider.dividerBlueDiv,
  },
  selectedChipText: {
    color: colors.typography.vampireBlack,
  },
  title: { color: colors.typography.vampireBlack },
  wrapper: {
    gap: dimensions[4],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
