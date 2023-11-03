import { Dimensions, StyleSheet } from 'react-native';
const { height, width } = Dimensions.get('window');

const styles = StyleSheet.create({
  backgroundAnimation: {
    ...StyleSheet.absoluteFillObject, // Cover the entire screen
    height,
    width,
  },
  innerWrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  overlayView: {
    height: height,
    paddingHorizontal: 20,
    position: 'absolute',
    width,
    zIndex: 1,
  },
});

export default styles;
