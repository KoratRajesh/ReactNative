import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: {
    borderRadius: 12,
    height: '100%',
  },
  item: {
    backgroundColor: colors.transparent,
    borderRadius: 16,
    height: '100%',
  },
  loaderWrapper: {
    left: '40%',
    position: 'absolute',
    top: '40%',
    zIndex: 3,
  },
  lottie: {
    alignSelf: 'center',
    height: dimensions[15],
    width: dimensions[15],
  },
});

export default styles;
