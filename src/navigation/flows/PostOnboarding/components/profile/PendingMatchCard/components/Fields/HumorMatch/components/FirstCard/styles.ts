import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  actionButtons: {
    aspectRatio: 1 / 5,
    height: '100%',
    position: 'absolute',
    top: 0,
    zIndex: 2,
  },
  background: { ...StyleSheet.absoluteFillObject },
  backgroundView: {
    backgroundColor: colors._newColors.common.black,
    borderRadius: 12,
    ...StyleSheet.absoluteFillObject,
  },
  nextButton: {
    right: 0,
  },
  previousButton: {
    left: 0,
  },
  tapLottie: {
    alignSelf: 'center',
    bottom: 0,
    height: 80,
    position: 'absolute',
    transform: [{ rotate: '-90deg' }],
    width: 80,
  },
});

export default styles;
