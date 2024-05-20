import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  addChip: {
    borderColor: colors._newColors.common.transparent,
    borderWidth: borderWidths['normal'],
  },
  addChipText: { color: colors._newColors.primary.yaleBlue },
  addIcon: { aspectRatio: 1, width: dimensions[5] },
  chip: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii['xs'],
    flexDirection: 'row',
    gap: dimensions[2],
    height: dimensions[12],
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
