import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.black,
    opacity: 0.75,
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
