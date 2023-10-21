import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';
const TEXT_COLOR = '#0F5E92';

const styles = StyleSheet.create({
  description: {
    color: colors.onyx,
  },
  distanceHeaderWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'column',
    gap: dimensions[2],
    justifyContent: 'space-between',
  },
  distanceRangeWrapper: { gap: dimensions[3] },
  distanceText: { color: TEXT_COLOR },
  radioTileWrapper: { flexDirection: 'row', flex: 1 },
  rangeText: { color: colors.black },

  switchView: {
    alignItems: 'flex-start',
    backgroundColor: colors.transparent,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  textContainer: {
    flex: 0.8, // 80% width
  },
  title: { color: colors.vampireBlack },
  wrapper: { gap: dimensions[5] },
});

export default styles;
