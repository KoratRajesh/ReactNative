import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundAnimation: {
    ...StyleSheet.absoluteFillObject, // Cover the entire screen
  },
  buttonWrapper: {
    alignItems: 'center',
    bottom: 36,
    position: 'absolute',
    width: '100%',
  },
  innerWrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  overlayView: {
    paddingHorizontal: 20,
    ...StyleSheet.absoluteFillObject,
  },
  waveLottie: {
    height: 200,
    maxHeight: '20%',
    width: '100%',
  },
});

export default styles;
