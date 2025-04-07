import { StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bPercentBG: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
  },
  bPercentText: {
    color: colors.primary.yaleBlue,
  },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    height: 19.6,
    marginLeft: 2.2,
  },
  outerCircular: {
    aspectRatio: 1,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    height: dimensions[6],
    position: 'absolute',
    top: -2.4,
  },
  percentWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thin,
    bottom: 0,
    height: 12,
    left: 0,
    position: 'absolute',
    width: 24,
  },
  selectedPercentBg: {
    backgroundColor: colors.background.arcticBlue,
    borderColor: colors.divider.dividerBlueDiv,
  },
  wrapper: {
    justifyContent: 'center',
    paddingBottom: 6,
  },
  yPercentBG: {
    backgroundColor: colors.semantics.cosmicYellowYellow_1,
    borderColor: colors.common.white,
  },
  yPercentText: {
    color: colors.common.black,
  },
});

export default styles;
