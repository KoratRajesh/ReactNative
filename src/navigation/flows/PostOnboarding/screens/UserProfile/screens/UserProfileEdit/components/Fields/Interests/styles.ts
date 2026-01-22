import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addedInterestsWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.sm,
    gap: dimensions[4],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[4],
  },
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  cardCrossButton: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.primary.yaleBlue,
    borderColor: colors.common.white,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    justifyContent: 'center',
    marginRight: dimensions[2],
    position: 'absolute',
    right: -dimensions[4],
    top: -dimensions[2],
    width: dimensions[5],
  },
  chip: {
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    padding: dimensions[2],
  },
  chipText: {
    color: colors.typography.onyx,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
    rowGap: dimensions[3],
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
  },
  headerTitle: {
    color: colors.common.black,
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
    height: dimensions[11],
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
