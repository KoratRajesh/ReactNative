import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: { height: 36, width: 32 },
  incognitoText: { color: colors.blueTypo, textAlign: 'center' },
  metaText: { color: colors.onyxBlue, flex: 1 },
  textView: { gap: 4 },
  topView: { flexDirection: 'row', gap: 12 },
  wrapper: {
    backgroundColor: colors.white,
    borderRadius: dimensions[3],
    gap: dimensions[3],
    padding: dimensions[3],
  },
});

export default styles;
