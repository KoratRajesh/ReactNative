import { borderRadii } from '@foundation';
import { StyleSheet } from 'react-native';
const bg_color = '#f9ac52';
const styles = StyleSheet.create({
  chipWrapper: { marginTop: 4 },
  concerns: { flexDirection: 'column', gap: 12 },
  deleteMemeButton: {
    alignSelf: 'center',
  },
  meme: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
    width: 152,
  },
  memeImage: { flex: 1 },
  memeReasonView: { gap: 20 },
  okButton: { gap: 16 },
  reasonIcon: {
    aspectRatio: 1,
    backgroundColor: bg_color,
    borderRadius: borderRadii.full,
    height: 8,
    marginRight: 4,
  },
  text: { textAlign: 'center' },
  wrapper: { gap: 32, paddingHorizontal: 20, paddingTop: 12 },
});

export { styles };
