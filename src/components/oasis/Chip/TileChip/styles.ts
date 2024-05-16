import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  chipImage: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['2xs'],
    borderWidth: borderWidths['thick'],
    height: 30,
  },
  chipTitle: { color: colors.vampireBlack },
  contentWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  experimentalChipImage: { borderColor: colors.blueL2 },
  experimentalWrapper: { backgroundColor: colors._newColors.common.white },
  pendingMatchWrapper: { backgroundColor: colors.cardGreenColor },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii['xs'],
    flexDirection: 'row',
    gap: dimensions[1],
    padding: dimensions[2],
  },
});

export default styles;
