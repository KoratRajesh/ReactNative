import { StyleSheet } from 'react-native';
import { dimensions } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  gradient: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[4],
    justifyContent: 'center',
  },
  overlay: StyleSheet.absoluteFillObject,
  wrapper: {
    flex: 1,
    position: 'relative',
  },
});

export default styles;
