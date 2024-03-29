import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  image: { height: 355, left: -10, top: -45, width: 232 },
  imageContainer: {
    height: '65%',
    position: 'relative',
    right: '20%',
    top: -20,
  },
  innerWrapper: {
    gap: dimensions[8],
  },
  lottie: {
    aspectRatio: 1,
    left: 45,
    position: 'absolute',
    top: '57%',
    width: 200,
  },
  text: {
    paddingHorizontal: 20,
    textAlign: 'center',
  },
  wrapper: {
    backgroundColor: colors.blueL5,
    borderRadius: 20,
    gap: 16,
    marginHorizontal: 20,
    overflow: 'hidden',
    paddingBottom: 20,
  },
});

export { styles };
