import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  iconWrapper: { flexDirection: 'row', gap: 12 },

  titleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
  },
  wrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: dimensions[3],
    paddingHorizontal: 20,
  },
});

export default styles;
