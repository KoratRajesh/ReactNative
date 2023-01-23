import { StyleSheet } from 'react-native';

import { gridSystem } from '@foundation';

const styles = StyleSheet.create({
  background: { ...StyleSheet.absoluteFillObject },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    position: 'relative',
  },
  wrapper: {
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    position: 'relative',
    zIndex: 1,
  },
});

export default styles;
