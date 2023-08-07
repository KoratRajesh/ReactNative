import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[3],
  },
  header: { flex: 1, paddingHorizontal: dimensions[5], position: 'absolute' },

  wrapper: {
    flex: 1,
  },
});

export default styles;
