import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: { height: 36, width: 32 },
  incognitoText: { alignSelf: 'center' },
  metaText: { color: colors.onyxBlue, flex: 1 },
  textView: { flex: 1, gap: 4 },
  topView: { flexDirection: 'row', gap: 12 },
  wrapper: {
    backgroundColor: colors.white,
    borderRadius: dimensions[3],
    gap: dimensions[3],
    marginBottom: 8,
    marginHorizontal: 8,
    padding: dimensions[3],
  },
});

export default styles;
