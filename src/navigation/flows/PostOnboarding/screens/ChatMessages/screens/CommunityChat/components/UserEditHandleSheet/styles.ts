import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    gap: dimensions[2],
  },
  headerDescription: {
    color: colors.typography.onyx,
  },
  headerIcon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  wrapper: {
    gap: 16,
    paddingHorizontal: 20,
  },
});

export default styles;
