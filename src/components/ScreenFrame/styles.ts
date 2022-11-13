import { Dimensions, StyleSheet } from 'react-native';

const { height, width } = Dimensions.get('screen');

const styles = StyleSheet.create({
  background: {
    height,
    position: 'absolute',
    width,
    zIndex: 0,
  },
  container: { flex: 1 },
  wrapper: {
    flex: 1,
    overflow: 'hidden',
  },
});

export default styles;
