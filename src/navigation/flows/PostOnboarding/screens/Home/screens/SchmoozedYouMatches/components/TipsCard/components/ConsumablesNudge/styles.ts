import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.divider.dividerBlueDiv,
    height: '100%',
    width: 1.2,
  },
  image: { alignSelf: 'center', aspectRatio: 1, height: 40 },
  section: { flex: 1, gap: 12 },
  text: { color: colors.typography.onyx, textAlign: 'center' },
  wrapper: { flexDirection: 'row', gap: 12, justifyContent: 'space-between' },
});

export default styles;
