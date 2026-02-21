import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@foundation';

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
    height: '100%',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    width: '100%',
    // aspectRatio: introLottie.w / introLottie.h,
    // position: 'absolute',
    // top: 0,
    // width: width,
  },
  wrapper: {
    backgroundColor: colors.background.white,
    flex: 1,
    justifyContent: 'center',
  },
});

export default styles;
