import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  buttonWrap: {
    backgroundColor: colors.background.arcticBlue,
    paddingBottom: dimensions[6],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
  contentContainer: { gap: dimensions[3], paddingVertical: dimensions[3] },
  filtersWrap: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  loaderWrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  lottie: { aspectRatio: 1, height: dimensions[15] },
  resetButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 'auto',
  },
  resetButtonText: {
    color: colors.typography.blueDisabled,
  },
  scrollView: { marginHorizontal: dimensions[4] },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
