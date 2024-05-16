import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: { height: 36, width: 32 },
  incognitoText: {
    alignSelf: 'center',
    marginTop: dimensions[2],
    paddingBottom: dimensions[3],
  },
  metaText: { color: colors._newColors.typography.onyx, flex: 1 },
  textView: { flex: 1, gap: 4 },
  topView: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: dimensions[3],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[3],
  },
  wrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[3],
    margin: 8,
  },
});

export default styles;
