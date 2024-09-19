import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  background: {
    ...StyleSheet.absoluteFillObject,
  },
  itemWrapper: { flex: 1, justifyContent: 'center', paddingHorizontal: 20 },
  paginationContainer: {
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingTop: dimensions[12],
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
