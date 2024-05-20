import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  chipImage: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['2xs'],
    borderWidth: borderWidths['thicker'],
    height: 30,
  },
  chipTitle: { color: colors._newColors.typography.vampireBlack },
  contentWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  experimentalChipImage: {
    borderColor: colors._newColors.divider.dividerBlueDiv,
  },
  experimentalWrapper: {
    backgroundColor: colors._newColors.primary.blueShadesBlue_10,
  },
  pendingMatchWrapper: {
    backgroundColor: colors._newColors.greenShades.matchRecCard,
  },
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
