import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  ageRangeHeaderWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ageRangeWrapper: {
    backgroundColor: colors.white,
    borderRadius: borderRadii['2xs'],
    flexDirection: 'row',
    paddingBottom: dimensions[2],
    paddingHorizontal: dimensions[2],
  },
  description: { color: colors.onyx },
  radioDescriptionContainer: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    paddingRight: dimensions[8],
  },
  radioTileWrapper: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingVertical: dimensions[4],
  },
  rangeText: { color: colors.lilacPurple },
  wrapper: { gap: dimensions[2] },
});

export default styles;
