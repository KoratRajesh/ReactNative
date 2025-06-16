import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  loadingWrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[5],
    position: 'relative',
  },
});

export default styles;
