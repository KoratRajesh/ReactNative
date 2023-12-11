import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  background: { ...StyleSheet.absoluteFillObject },
  backgroundView: {
    backgroundColor: colors.black,
    borderRadius: 12,
    ...StyleSheet.absoluteFillObject,
  },
});

export default styles;
