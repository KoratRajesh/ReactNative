import { Dimensions, StyleSheet } from 'react-native';
import introLottie from '@lottie/Onboarding/vibe-check-women.json';
import { colors, dimensions } from '@foundation';

const { width } = Dimensions.get('window');
const styles = StyleSheet.create({
  bgGradient: {
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  footerWrap: {
    bottom: 0,
    height: 100,
    padding: 10,
    paddingHorizontal: dimensions[5],
    position: 'absolute',
    width: '100%',
  },
  getStartedButton: {
    backgroundColor: colors.common.white,
    height: dimensions[13],
  },
  getStartedWrap: {
    color: colors.primary.yaleBlue,
  },
  lottie: {
    aspectRatio: introLottie.w / introLottie.h,
    position: 'absolute',
    top: 0,
    width: width,
  },
  wrapper: {
    backgroundColor: colors.background.white,
    flex: 1,
    justifyContent: 'center',
  },
});

export default styles;
