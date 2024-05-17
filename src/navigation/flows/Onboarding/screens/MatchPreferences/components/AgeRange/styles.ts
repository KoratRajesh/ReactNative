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
  markerPressed: {
    borderColor: colors.darkBlue,
    borderWidth: 2,
  },
  recommendText: { color: colors._newColors.typography.onyx, marginBottom: 12 },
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
  sliderView: {
    gap: dimensions[5],
  },

  switchView: {
    alignItems: 'center',
    backgroundColor: colors.transparent,
    flexDirection: 'row',
    gap: dimensions[7],
    justifyContent: 'space-between',
    marginTop: dimensions[1.5],
  },

  textContainer: {
    flex: 0.8, // 80% width
  },
  wrapper: { gap: dimensions[2] },
});

export default styles;
