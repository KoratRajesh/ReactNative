import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors.white,
    gap: 8,
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[6],
  },
  header: { flex: 1, paddingHorizontal: dimensions[5], position: 'absolute' },

  paginationContainer: {
    flexDirection: 'row',
    gap: 8,
  },

  wrapper: {
    flex: 1,
  },
});

export default styles;
