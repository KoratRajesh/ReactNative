import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  wrapper: {
    aspectRatio: 1 / 1,
    flex: 1,
    transform: [{ rotate: '90deg' }],
  },
  childrenContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ rotate: '-90deg' }], // Counter-rotate to undo parent rotation
  },
});

export default styles;
