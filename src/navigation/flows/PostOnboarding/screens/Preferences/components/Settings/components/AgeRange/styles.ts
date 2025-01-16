import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  ageRangeHeaderWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ageRangeWrapper: { gap: dimensions[2] },
  description: {
    color: colors.typography.onyx,
    flex: 1,
  },
  radioTileWrapper: { flexDirection: 'row' },
  rangeText: { color: colors.primary.yaleBlue },
  wrapper: { gap: dimensions[5.5] },
});

export default styles;
