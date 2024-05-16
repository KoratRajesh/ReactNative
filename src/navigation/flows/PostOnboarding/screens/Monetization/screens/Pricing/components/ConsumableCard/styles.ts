import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: { aspectRatio: 1, height: 80 },
  text: { textAlign: 'center' },
  textView: { flexDirection: 'column', gap: 8 },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[4],
    flexDirection: 'column',
    gap: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[4],
  },
});

export default styles;
