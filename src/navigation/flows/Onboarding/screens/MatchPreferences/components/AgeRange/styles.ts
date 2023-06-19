import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  ageRangeHeaderWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ageRangeText: { color: colors.onyxBlue, marginBottom: dimensions[1] },
  ageRangeWrapper: {
    backgroundColor: colors.flashWhite,
    borderRadius: borderRadii['2xs'],
    flexDirection: 'row',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  butterflyView: {
    backgroundColor: colors.white,
    borderRadius: dimensions[2],
    paddingHorizontal: dimensions[16] / 10,
    paddingVertical: dimensions[8] / 10,
  },
  image: {
    height: dimensions[6.5],
    width: dimensions[6.5],
  },
  rangeText: { color: colors.lilacPurple },
  recommendText: {
    color: colors.onyx,
  },
  recommendView: {
    alignItems: 'center',
    backgroundColor: colors.paleBlue,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[2],
  },
  sliderView: {
    marginTop: dimensions[6],
  },
  switchView: {
    alignItems: 'center',
    backgroundColor: colors.transparent,
    flexDirection: 'row',
    gap: dimensions[7],
    justifyContent: 'space-between',
    marginTop: dimensions[6],
  },
  textContainer: {
    flex: 0.8, // 80% width
  },
  wrapper: { gap: dimensions[2] },
});

export default styles;
