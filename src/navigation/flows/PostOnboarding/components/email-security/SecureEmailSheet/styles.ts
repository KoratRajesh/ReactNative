import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  description: {
    color: colors._newColors.typography.onyx,
    textAlign: 'center',
  },
  google: { aspectRatio: 1, height: 24 },
  image: { alignSelf: 'center', aspectRatio: 1, height: 80 },
  textWrapper: { gap: 8 },
  title: { alignSelf: 'center' },
  wrapper: {
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[5],
  },
});

export default styles;
