import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem, stroke } from '@foundation';

const styles = StyleSheet.create({
  bottomSheet: {
    paddingBottom: dimensions[2],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingTop: dimensions[3],
  },
  bottomSheetButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    paddingVertical: dimensions[4],
  },
  criticalOption: { color: colors.cinnabarRed },
  divider: {
    backgroundColor: colors.chillGrey2,
    height: stroke['md'],
    width: '100%',
  },
  feedbackBottomSheet: {
    paddingBottom: dimensions[2],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingTop: dimensions[4],
  },
  option: { color: colors.vampireBlack },
});

export default styles;
