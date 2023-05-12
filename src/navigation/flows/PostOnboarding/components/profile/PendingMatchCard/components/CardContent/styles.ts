import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  fieldIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[4],
  },
  fieldsWrapper: {
    gap: dimensions[7],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingVertical: dimensions[6],
  },
});

export default styles;
