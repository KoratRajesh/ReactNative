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
    top: -150,
    width: '100%',
  },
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
