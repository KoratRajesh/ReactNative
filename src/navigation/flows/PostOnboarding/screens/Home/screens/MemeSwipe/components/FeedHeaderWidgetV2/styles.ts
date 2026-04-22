import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgGradient: StyleSheet.absoluteFillObject,
  boostIcon: {
    height: 40,
    width: 40,
  },
  botRiya: {
    height: 40,
    width: 40,
  },
  fixProfileImage: {
    borderRadius: 20,
    height: 40,
    width: 40,
  },
  gradientWidth: {
    width: 170,
  },
  iconWrap: {
    alignSelf: 'center',
    bottom: -6,
    position: 'absolute',
  },
  image: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 40,
    top: -2,
  },
  imageWrap: {
    paddingRight: dimensions[2],
  },
  infoText: {
    paddingLeft: 8,
  },
  insightIcon: {
    height: 44,
    width: 44,
  },
  insightText: {
    color: colors.typography.blueDivText,
    letterSpacing: 1.4,
    paddingLeft: 8,
  },
  insightWrap: {
    flex: 1,
    gap: dimensions[1],
    justifyContent: 'center',
    paddingVertical: dimensions[2],
  },
  interestIcon: {
    height: 44,
    width: 48,
  },
  peopleFinderIcon: {
    height: 40,
    width: 40,
  },
  pokeIcon: {
    height: 20,
    width: 20,
  },
  progressBar: {
    backgroundColor: colors.primary.yaleBlue,
    height: 3,
  },
  progressBarBottom: {
    bottom: 0,
  },
  progressBarContainer: {
    left: 0,
    position: 'absolute',
    right: 0,
    zIndex: 2,
  },
  progressBarTop: {
    top: 0,
  },
  religiousBeliefsContainer: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    height: 40,
    justifyContent: 'center',
  },
  religiousBeliefsIcon: {
    aspectRatio: 1,
    height: 28,
  },
  shortcutIcon: {
    height: 54,
    width: 48,
  },
  title: {
    color: colors.typography.blueDivText,
    letterSpacing: 1.4,
    paddingLeft: 6,
  },
  titleViewWrap: {
    alignSelf: 'stretch',
    flex: 1,
    gap: dimensions[1],
  },
  titleWrap: { height: 22, justifyContent: 'center' },
  undoIconWrap: {
    alignItems: 'center',
    alignSelf: 'center',
    aspectRatio: 1,
    backgroundColor: colors.primary.blueShadesBlue_1,
    borderColor: colors.background.arcticBlue,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    bottom: -6,
    height: 24,
    justifyContent: 'center',
    position: 'absolute',
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderBottomLeftRadius: borderRadii.md,
    borderBottomRightRadius: borderRadii.md,
    borderColor: colors.divider.dividerBlueDiv,
    borderTopLeftRadius: borderRadii.xs,
    borderTopRightRadius: borderRadii.md,
    borderWidth: 0.8,
    flexDirection: 'row',
    gap: 8,
    height: 70,
    marginHorizontal: 8,
    overflow: 'hidden',
  },
});

export default styles;
