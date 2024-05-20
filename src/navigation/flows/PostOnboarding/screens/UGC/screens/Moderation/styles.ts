import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors._newColors.common.white,
    gap: 16,
    paddingBottom: 32,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  flatlistContainer: {
    flex: 1,
    gap: dimensions[4],
  },
  gif: { borderRadius: 12, height: dimensions[60] },
  image: {
    alignSelf: 'center',
    aspectRatio: 0.8333,
    height: dimensions[24],
  },
  innerWrapper: { flex: 1, gap: 24, paddingHorizontal: 20 },
  subtext: { color: colors._newColors.typography.onyx, textAlign: 'center' },
  textWrapper: { alignItems: 'center', gap: 8 },
  wrapper: {
    flex: 1,
  },
});

export default styles;
