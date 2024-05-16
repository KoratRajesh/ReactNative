import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  description: { color: colors._newColors.typography.onyx },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
  },
  image: { height: 100, width: 112 },
  imageWrapper: {
    alignItems: 'center',
    backgroundColor: colors.red,
    flex: 0.3,
    paddingTop: 12,
  },
  itemWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: 12,
    flex: 1,
    flexDirection: 'row',
    marginBottom: 24,
    overflow: 'hidden',
  },
  textWrapper: { flex: 0.7, gap: 8, padding: 16 },
  wrapper: {
    flex: 1,
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
