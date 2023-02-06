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
    height: dimensions[10],
    padding: dimensions[2],
  },
  chipImage: {
    aspectRatio: 1,
    borderColor: colors.lilacPurple,
    borderRadius: borderRadii['2xs'],
    borderWidth: borderWidths['normal'],
    width: dimensions[6],
  },
  wrapper: { marginBottom: dimensions[4] },
});

export default styles;
