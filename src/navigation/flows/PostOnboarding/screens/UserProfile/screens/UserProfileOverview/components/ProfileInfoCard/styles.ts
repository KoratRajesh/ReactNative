import { StyleSheet } from 'react-native';
import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  gradient: { ...StyleSheet.absoluteFillObject },
  wrapper: {
    gap: dimensions[5],
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[5],
    zIndex: 1,
  },
});

export default styles;
