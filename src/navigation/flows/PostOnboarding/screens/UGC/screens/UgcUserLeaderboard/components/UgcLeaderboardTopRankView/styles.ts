import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  confetti: {
    alignSelf: 'center',
    height: '100%',
    position: 'absolute',
    top: 0,
    width: '100%',
  },
  loderWrap: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  lottie: { aspectRatio: 1, height: dimensions[15] },
  shareCardWrapper: {
    left: -9999,
    position: 'absolute',
    top: -9999,
  },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
