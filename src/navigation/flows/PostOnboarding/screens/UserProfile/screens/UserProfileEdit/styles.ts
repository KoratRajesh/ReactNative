import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[5],
    justifyContent: 'space-between',
    position: 'relative',
  },
  innerWrapper: {
    flex: 1,
    gap: dimensions[4],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
