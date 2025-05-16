import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bgGradient: {
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  bottomWrap: {
    backgroundColor: colors.background.white,
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[3],
  },
  customizingText: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  footerWrap: {
    backgroundColor: colors.red,
    bottom: 0,
    height: 100,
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
  loaderWrapper: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    position: 'absolute',
    width: '100%',
  },
  lottie: {
    aspectRatio: 1,
    width: dimensions[50],
  },
  videoPlayerWrap: {
    backgroundColor: colors.divider.dividerBlueDiv,
    flex: 1,
    marginHorizontal: dimensions[2],
  },
  videoWrap: {
    flex: 1,
    zIndex: 2,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[2],
  },
});

export default styles;
