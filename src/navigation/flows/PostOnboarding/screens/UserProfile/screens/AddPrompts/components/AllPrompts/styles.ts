import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  stroke,
} from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  chip: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['normal'],
    paddingHorizontal: 8,
    paddingVertical: 7,
  },
  chipText: {
    color: colors.typography.onyx,
  },
  dividerBlue: {
    backgroundColor: colors.divider.dividerBlueDiv,
    height: stroke['md'],
  },
  dividerWhite: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: stroke['md'],
  },
  listItem: {
    paddingVertical: 20,
  },
  page: {
    flex: 1,
    padding: 20,
  },
  pagerView: {
    flex: 1,
  },
  pagerheader: {
    gap: 12,
    paddingHorizontal: 20,
  },
  selectedChip: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.greenShades.greenDull1,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['normal'],
    paddingHorizontal: 8,
    paddingVertical: 7,
  },
  selectedChipText: {
    color: colors.typography.vampireBlack,
  },
  wrapper: {
    flex: 1,
    gap: 20,
    paddingTop: dimensions[30],
  },
});

export default styles;
