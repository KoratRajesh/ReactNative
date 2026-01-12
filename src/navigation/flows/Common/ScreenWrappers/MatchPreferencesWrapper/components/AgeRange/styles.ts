import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  customMarker: {
    aspectRatio: 1,
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['full'],
    borderWidth: 2,
    height: 24,
  },
  markerPressed: {
    borderColor: colors.primary.yaleBlue,
    borderWidth: 2,
  },
  recommendText: { color: colors.typography.typoSecondary, marginBottom: 12 },
  reportIcon: {
    aspectRatio: 1,
    height: dimensions[3],
  },
  sliderLabel: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_4,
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
    color: colors.common.white,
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
  wideAgeRangeInfo: {
    alignItems: 'center',
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  wideAgeRangeWrap: {
    alignItems: 'center',
    top: -dimensions[2],
  },
  wrapper: { gap: dimensions[2] },
});

export default styles;
