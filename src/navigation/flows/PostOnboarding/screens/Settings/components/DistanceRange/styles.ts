import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  customMarker: {
    aspectRatio: 1,
    backgroundColor: colors._newColors.monoVariants.chillGrey_1,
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
  rangeText: { color: colors._newColors.common.black },
  sliderLabel: {
    alignItems: 'center',
    backgroundColor: colors._newColors.primary.blueShadesBlue_4,
    borderRadius: 20,
    bottom: 0,
    justifyContent: 'center',
    minHeight: 24,
    minWidth: 24,
    paddingHorizontal: 4.5,
    paddingVertical: 2.5,
    position: 'absolute',
  },
  sliderLabelText: {
    alignItems: 'center',
    color: colors._newColors.common.white,
    fontSize: 12,
    fontStyle: 'normal',
    textAlign: 'center',
  },
  switchView: {
    alignItems: 'flex-start',
    backgroundColor: colors._newColors.common.transparent,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  textContainer: {
    flex: 0.8, // 80% width
  },
  title: { color: colors._newColors.typography.vampireBlack },
  wrapper: { gap: dimensions[5] },
});

export default styles;
