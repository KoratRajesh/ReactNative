import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addToProfileText: {
    color: colors.background.tidalGreen,
  },
  addToProfileWrap: {
    alignItems: 'center',
    backgroundColor: colors.typography.vampireBlack,
    borderColor: colors.typography.tDisabled,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    marginTop: dimensions[1],
    paddingVertical: dimensions[2],
  },
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    flex: 1,
    opacity: 0.7,
  },
  gradient: {
    borderRadius: borderRadii.md,
    ...StyleSheet.absoluteFillObject,
  },
  graphics: {
    height: dimensions[15],
  },
  iconWrapper: { aspectRatio: 1, height: 20 },
  infoText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  innerWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.md,
    gap: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
