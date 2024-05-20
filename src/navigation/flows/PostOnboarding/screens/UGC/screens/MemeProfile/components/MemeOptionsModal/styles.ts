import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors._newColors.common.black,
    opacity: 0.75,
  },
  innerWrapper: { position: 'absolute' },
  lottieWrapper: {
    alignItems: 'center',
    bottom: -56,
    position: 'absolute',
    width: '100%',
  },
  moreOptionsText: {
    alignSelf: 'center',
    bottom: 10,
    color: colors._newColors.common.white,
    textAlign: 'center',
  },

  pressLottie: {
    aspectRatio: 1,
    left: 0,
    width: 100,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
