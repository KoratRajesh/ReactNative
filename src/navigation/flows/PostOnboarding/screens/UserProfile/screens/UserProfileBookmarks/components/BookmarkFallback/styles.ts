import { dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  image: {
    borderRadius: 12,
    height: '100%',
    width: '100%',
    // aspectRatio:1/1,
  },
  imageContainer: {
    height: '65%',
    left: '20%',
    position: 'relative',
  },
  innerWrapper: {
    gap: dimensions[8],
  },
  lottie: {
    // backgroundColor: colors.red,
    flex: 1,
    height: 200,
    position: 'absolute',
    right: '37%',
    top: '68%',
    width: 200,
  },
  text: {
    textAlign: 'center',
  },
  wrapper: {
    aspectRatio: 0.63,
    paddingHorizontal: 20,
    paddingTop: 52,
    width: '100%',
  },
});

export { styles };
