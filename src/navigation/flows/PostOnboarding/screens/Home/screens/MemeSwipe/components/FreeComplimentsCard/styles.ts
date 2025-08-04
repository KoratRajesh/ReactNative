import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgImage: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  infoText: { color: colors.typography.tDisabled, textAlign: 'center' },
  infoWrap: {
    alignItems: 'center',
    gap: dimensions[3],
    width: '100%',
  },
  lottie: {
    aspectRatio: 319 / 238,
    width: '100%',
  },
  mainWrapper: {
    height: '100%',
    width: '100%',
  },
  memeOfficerText: { color: colors.background.tidalGreen },
  normalContentWrapper: {
    alignItems: 'center',
  },
  progressBar: {
    backgroundColor: colors.background.tidalGreen,
    height: '100%',
  },
  progressContainer: {
    backgroundColor: colors.common.transparent,
    bottom: 0,
    height: dimensions[1.5],
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  swipeMeme: {
    alignSelf: 'center',
    bottom: dimensions[6],
    color: colors.background.arcticBlue,
    position: 'absolute',
  },
  wrapper: {
    borderRadius: borderRadii.lg,
    flex: 1,
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: dimensions[5],
  },
  youCanBecome: {
    color: colors.background.white,
    textAlign: 'center',
  },
});

export default styles;
