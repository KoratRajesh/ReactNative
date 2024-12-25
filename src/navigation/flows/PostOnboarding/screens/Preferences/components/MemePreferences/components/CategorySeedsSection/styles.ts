import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, borderWidths } from '@foundation';

const styles = StyleSheet.create({
  categorySeedsWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  selectedTitle: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.divider.dividerBlueDiv,
  },
  selectedTitleLabel: {
    color: colors.primary.yaleBlue,
  },
  tileLabel: { color: colors.typography.vampireBlack },
  title: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.common.white,
    borderRadius: borderRadii['sm'],
    borderWidth: borderWidths['normal'],
    flexDirection: 'row',
    height: dimensions[11],
    paddingHorizontal: dimensions[3],
    width: '50%',
  },
  wrapper: {
    gap: dimensions[4],
  },
});

export default styles;
