import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    alignSelf: 'center',
    bottom: dimensions[8],
    position: 'absolute',
    width: '100%',
  },
  countText: { color: colors._newColors.typography.onyx },
  frequentContainer: { gap: 12, marginTop: dimensions[2] },
  header: { alignItems: 'center', gap: dimensions[3] },
  languages: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  wrapper: { flex: 1, gap: dimensions[5], paddingHorizontal: dimensions[5] },
});

export default styles;
