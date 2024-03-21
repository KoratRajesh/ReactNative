import { borderRadii, colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  concerns: { flexDirection: 'column', gap: 12 },
  memeReasonView: { gap: 20 },
  reasonIcon: {
    aspectRatio: 1,
    backgroundColor: colors.peachOrange,
    borderRadius: borderRadii.full,
    height: 8,
    marginRight: 4,
  },
  text: { textAlign: 'center' },
  wrapper: {
    flex: 1,
  },
});

export default styles;
