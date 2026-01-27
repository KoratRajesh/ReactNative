import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addInterestText: {
    color: colors.primary.yaleBlue,
    fontWeight: '600',
  },
  addInterestWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  addedInterestsWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.sm,
    paddingVertical: dimensions[4],
  },
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  chip: {
    alignItems: 'center',
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.greenShades.greenDull1,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    flexDirection: 'row',
    // gap: 4,
    padding: dimensions[1],
    paddingLeft: dimensions[1.5],
  },
  chipText: {
    color: colors.typography.vampireBlack,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[3],
    rowGap: dimensions[3],
  },
  crossIcon: {
    padding: 4,
  },
  crossIconWrapper: {
    position: 'absolute',
    right: -8,
    top: -8,
  },
  editWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    paddingBottom: dimensions[2.5],
    paddingHorizontal: dimensions[3],
  },
  headerTitle: {
    color: colors.typography.onyx,
    flex: 1,
  },
  heading: {
    color: colors.typography.vampireBlack,
  },
  iconWrapper: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.common.white,
    borderRadius: borderRadii.xs,
    borderWidth: 1.2,
    justifyContent: 'center',
    position: 'absolute',
  },
  infoText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  infoTextWrapper: {
    gap: dimensions[2],
  },
  infoWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.sm,
    gap: dimensions[4],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[8],
  },
  interestsIcon: {
    aspectRatio: 1,
  },
  loaderWrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  lottie: { aspectRatio: 1, height: dimensions[15] },
  title: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  wrapper: {
    gap: dimensions[5],
  },
  yaleBlue: {
    color: colors.primary.yaleBlue,
  },
});

export default styles;
