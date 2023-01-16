import { StyleSheet } from 'react-native';

import { gridSystem } from '@foundation';

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    position: 'relative',
  },
  wrapper: {
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    zIndex: 1,
  },
});

export { styles };
