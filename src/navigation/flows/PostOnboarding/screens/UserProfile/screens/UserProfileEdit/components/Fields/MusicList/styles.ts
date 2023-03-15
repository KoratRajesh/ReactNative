import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  addChip: {
    borderColor: colors.lilacPurple,
    borderWidth: borderWidths['normal'],
  },
  addChipText: { color: colors.vampireBlack },
  chip: {
    alignItems: 'center',
    backgroundColor: colors.titanPurple,
    borderRadius: borderRadii['xs'],
    flexDirection: 'row',
    gap: dimensions[2],
    height: dimensions[10],
    padding: dimensions[2],
  },
  chipsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
  },
  contentWrapper: { gap: dimensions[4] },
  wrapper: { gap: dimensions[7] },
});

export default styles;
