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
    justifyContent: 'center',
  },
  menuOption: {
    paddingVertical: dimensions[4],
  },
  monthTitle: { color: colors.primary.yaleBlue },
  optionText: { color: colors.typography.vampireBlack, textAlign: 'center' },
  raysImage: {
    flex: 1,
    ...StyleSheet.absoluteFillObject,
  },
  secondThirdCreatorWrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    top: -dimensions[9],
  },
  titleView: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    paddingBottom: dimensions[8],
  },
  wrapper: {
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[4],
  },
});

export default styles;
