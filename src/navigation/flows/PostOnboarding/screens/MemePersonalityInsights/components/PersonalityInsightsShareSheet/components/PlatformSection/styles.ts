import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  headerTitle: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
  },
  headerWrapper: {
    gap: dimensions[4],
  },
  wrapper: { gap: dimensions[4], paddingHorizontal: dimensions[5] },
});

export default styles;
