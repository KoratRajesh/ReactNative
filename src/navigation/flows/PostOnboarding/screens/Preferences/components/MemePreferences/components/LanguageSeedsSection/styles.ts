import { StyleSheet } from 'react-native';

import { dimensions, colors, borderRadii, borderWidths } from '@foundation';

const styles = StyleSheet.create({
  pressableWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.common.white,
    borderRadius: borderRadii['sm'],
    borderWidth: borderWidths['normal'],
    flex: 1,
    flexDirection: 'row',
    height: dimensions[11],
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[3],
  },
  row: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  rowList: { gap: dimensions[3] },
  selectedSeedColor: { color: colors.primary.yaleBlue },
  selectedWrapper: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.divider.dividerBlueDiv,
  },
  tileWrapper: { flex: 1 },
  wrapper: { gap: dimensions[4] },
});

export default styles;
