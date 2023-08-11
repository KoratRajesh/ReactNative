import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: { aspectRatio: 1, height: 100 },
  text: { textAlign: 'center' },
  textView: { flexDirection: 'column', gap: 8 },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    flexDirection: 'column',
    gap: 20,
    paddingHorizontal: 12,
    paddingVertical: 25.5,
  },
});

export default styles;
