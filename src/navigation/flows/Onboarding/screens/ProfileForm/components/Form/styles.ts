import { StyleSheet } from 'react-native';

import { borderWidths, colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  fieldsWrapper: {
    gap: dimensions[4],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingVertical: dimensions[5],
  },
  imageWrapper: {
    borderBottomColor: colors.black,
    borderBottomWidth: borderWidths.normal,
  },
  // TODO: Remove this after figuring out way to keep field above.
  listContent: {
    flexGrow: 1,
    paddingBottom: 2 * dimensions[56],
  },
  navigationButtonsWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: dimensions[2],
  },
});

export default styles;
