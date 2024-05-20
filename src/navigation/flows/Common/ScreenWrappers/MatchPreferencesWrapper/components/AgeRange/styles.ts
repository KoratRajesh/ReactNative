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
  markerPressed: {
    borderColor: colors._newColors.primary.yaleBlue,
    borderWidth: 2,
  },
  recommendText: { color: colors._newColors.typography.onyx, marginBottom: 12 },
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
  sliderView: {
    gap: dimensions[2],
  },

  switchView: {
    alignItems: 'center',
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
