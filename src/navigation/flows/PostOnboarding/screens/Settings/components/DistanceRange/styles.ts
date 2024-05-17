import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  customMarker: {
    aspectRatio: 1,
    backgroundColor: colors.chillGrey1,
    borderColor: colors._newColors.primary.yaleBlue,
    borderRadius: borderRadii['full'],
    borderWidth: 2,
    height: 24,
  },
  description: {
    color: colors._newColors.typography.onyx,
  },
  distanceHeaderWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'column',
    gap: dimensions[2],
    justifyContent: 'space-between',
  },
  distanceRangeWrapper: { gap: dimensions[3] },
  distanceText: { color: colors._newColors.primary.yaleBlue },
  radioTileWrapper: { flexDirection: 'row', flex: 1 },
  rangeText: { color: colors.black },
  sliderLabel: {
    backgroundColor: colors.paleBlue,
    borderRadius: 4,
    bottom: 0,
    minWidth: 20,
    paddingHorizontal: 4,

    position: 'absolute',
  },
  sliderLabelText: {
    alignItems: 'center',
    color: colors._newColors.typography.onyx,
    fontSize: 12,
    fontStyle: 'normal',
    textAlign: 'center',
  },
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
