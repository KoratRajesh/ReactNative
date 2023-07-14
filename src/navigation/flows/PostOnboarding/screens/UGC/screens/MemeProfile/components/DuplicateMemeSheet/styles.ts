import { borderRadii, colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  concerns: { flexDirection: 'column', gap: 12 },
  meme: {
    alignItems: 'center',
    borderRadius: 12,
  },
  memeImage: { aspectRatio: 1, width: 152 },
  memeReasonView: { gap: 20 },
  reasonIcon: {
    aspectRatio: 1,
    backgroundColor: colors.peachOrange,
    borderRadius: borderRadii.full,
    height: 8,
    marginRight: 4,
  },
  text: { textAlign: 'center' },
  wrapper: { gap: 32, paddingHorizontal: 20 },
});

export { styles };
