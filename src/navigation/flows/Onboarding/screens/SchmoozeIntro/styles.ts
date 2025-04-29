import { Dimensions, StyleSheet } from 'react-native';
import introLottie from '@lottie/Onboarding/men-intro.json';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const { width, height } = Dimensions.get('window');
const styles = StyleSheet.create({
  bgGradient: {
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  bglottie: {
    aspectRatio: introLottie.w / introLottie.h,
    position: 'absolute',
    top: 0,
    width: width,
  },
  centerInfoWrap: {
    alignItems: 'center',
    gap: dimensions[8],
    position: 'absolute',
    top: height / 2 - dimensions[22],
  },
  confetti: {
    alignItems: 'center',
    aspectRatio: 1,
    position: 'absolute',
    top: -130,
    width: width - dimensions[14],
  },
  countInfoWrap: {
    gap: dimensions[2],
    position: 'absolute',
    width: width / 2,
  },
  countText: {
    color: colors.background.tidalGreen,
    textAlign: 'center',
  },
  matchPrefProgressRing: {
    aspectRatio: 1,
    position: 'absolute',
    width: width - dimensions[14],
  },
  matchPrefViewWrap: {
    alignItems: 'center',
    aspectRatio: 1,
    justifyContent: 'center',
    width: '100%',
  },
  overlayGradient: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    transform: [{ rotate: '180deg' }],
  },
  peopleMatch: {
    color: colors.typography.blueDisabled,
    textAlign: 'center',
  },
  profileImage: {
    aspectRatio: 1,
    borderColor: colors.typography.blueDisabled_2,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    height: dimensions[30],
  },
  profileImageTopGradient: {
    borderRadius: borderRadii.full,
    height: '100%',
    opacity: 0.8,
    position: 'absolute',
    width: width - dimensions[20],
  },
  profilePicCircular: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.primary.blueShadesBlue_1,
    borderRadius: borderRadii.full,
    height: dimensions[40],
    justifyContent: 'center',
  },
  profilePrefLoclottie: {
    height: dimensions[20],
    top: 8,
    width: width,
  },
  progressRing: {
    aspectRatio: 1,
    height: dimensions[44],
    position: 'absolute',
  },
  userProfile: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    opacity: 0.08,
    width: width - dimensions[20],
  },
  weCuratingText: {
    color: colors.common.white,
    paddingHorizontal: dimensions[6],
    textAlign: 'center',
  },
  wrapper: {
    backgroundColor: colors.background.white,
    flex: 1,
    justifyContent: 'center',
  },
});

export default styles;
