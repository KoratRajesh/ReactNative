import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  blurWrap: {
    opacity: 0.5,
  },
  lottie: {
    height: dimensions[20],
    width: dimensions[20],
  },
  lottieWrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: dimensions[25],
    flexDirection: 'column',
    gap: dimensions[1],
    height: dimensions[43],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[6],
    width: dimensions[30],
  },
  overlay: StyleSheet.absoluteFillObject,
  superLikeText: {
    textAlign: 'center',
    width: dimensions[20],
  },
  wrapper: {
    flex: 1,
    position: 'relative',
  },
});

export default styles;
