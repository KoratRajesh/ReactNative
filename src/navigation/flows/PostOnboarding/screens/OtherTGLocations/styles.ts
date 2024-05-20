import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  body: { color: colors._newColors.typography.onyx, textAlign: 'center' },
  innerWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[4],
    gap: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  locationIcon: { alignSelf: 'center', aspectRatio: 1, width: 100 },
  section: { gap: dimensions[4] },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
