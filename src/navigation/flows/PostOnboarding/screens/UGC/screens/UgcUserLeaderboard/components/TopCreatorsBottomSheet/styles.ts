import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  badgeIcon: {
    bottom: -8,
    height: dimensions[7],
    position: 'absolute',
    right: -8,
    width: dimensions[7.5],
  },
  bgGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  creatorImage: {
    aspectRatio: 1,
    borderColor: colors.monoVariants.chillGrey_1,
    borderRadius: borderRadii.full,
    borderWidth: 1,
    height: dimensions[16],
  },
  creatorInfoWrapper: {
    alignItems: 'center',
    gap: dimensions[3],
    overflow: 'visible',
    paddingBottom: 30,
    width: 62,
  },
  creatorsWrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[12],
  },
  menuOption: {
    paddingVertical: dimensions[4],
  },
  monthTitle: { color: colors.primary.yaleBlue },
  optionText: {
    alignContent: 'center',
    bottom: 0,
    color: colors.typography.vampireBlack,
    flexWrap: 'nowrap',
    left: -dimensions[15],
    position: 'absolute',
    right: -dimensions[15],
    textAlign: 'center',
  },
  raysImage: {
    bottom: 0,
    flex: 1,
    left: 0,
    position: 'absolute',
    right: 0,
    top: -80,
  },
  titleView: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    paddingBottom: dimensions[8],
  },
  wrapper: {
    paddingBottom: dimensions[12],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
