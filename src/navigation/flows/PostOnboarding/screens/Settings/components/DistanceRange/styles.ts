import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  description: {
    color: colors.onyx,
    flex: 1,
  },
  distanceHeaderWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  distanceRangeWrapper: { gap: dimensions[1.5] },
  radioTileWrapper: { flexDirection: 'row' },
  rangeText: { color: colors.lilacPurple },
  wrapper: { gap: dimensions[5.5] },
});

export default styles;
