import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[5],
    justifyContent: 'space-between',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    position: 'relative',
  },
  list: {
    gap: dimensions[10],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  scrollWrapper: { gap: dimensions[6] },
  title: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
    position: 'relative',
  },
});

export default styles;
