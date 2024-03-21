import { borderRadii, colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  concerns: { flexDirection: 'column', gap: 12 },
  infoWrapper: { gap: 32 },
  meme: {
    alignSelf: 'center',
    aspectRatio: 1,
    backgroundColor: colors.greenAccent,
    borderRadius: 12,
    overflow: 'hidden',
    width: 152,
  },
  memeImage: { flex: 1 },
  memeReasonView: { gap: 20 },
  reasonIcon: {
    aspectRatio: 1,
    backgroundColor: colors.peachOrange,
    borderRadius: borderRadii.full,
    height: 8,
    marginRight: 4,
  },
  text: { textAlign: 'center' },
  wrapper: { gap: 24, paddingHorizontal: 20, paddingTop: 12 },
});

export { styles };
