import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.black,
    opacity: 0.75,
  },
  ftuInnerWrapper: {
    backgroundColor: colors.white,
    borderRadius: 20,
    gap: 24,
    padding: 16,
  },
  ftuLottie: { flex: 1 },
  ftuLottieWrapper: {
    aspectRatio: 0.82,
    borderRadius: 12,
    overflow: 'hidden',
    width: '100%',
  },
  ftuModalWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 32,
    paddingHorizontal: 20,
  },
  innerWrapper: { position: 'absolute' },
  lottieWrapper: {
    alignItems: 'flex-start',
    bottom: -60,
    position: 'absolute',
    width: '100%',
  },
  moreOptionsText: {
    alignSelf: 'flex-start',
    bottom: 10,
    color: colors.white,
    left: '30%',
    position: 'relative',
  },

  pressLottie: {
    aspectRatio: 1,
    left: '50%',
    width: 40,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
