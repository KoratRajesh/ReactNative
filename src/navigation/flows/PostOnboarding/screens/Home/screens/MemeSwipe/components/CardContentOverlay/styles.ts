import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  contentWrapper: { alignItems: 'center' },
  gradient: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  overlay: StyleSheet.absoluteFillObject,
  wrapper: {
    flex: 1,
    position: 'relative',
  },
});

export default styles;
