import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    gap: dimensions[4],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
