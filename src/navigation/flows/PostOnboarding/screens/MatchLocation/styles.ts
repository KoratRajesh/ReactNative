import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[5],
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
    position: 'relative',
  },
  titleAlign: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[2],
  },
});

export default styles;
