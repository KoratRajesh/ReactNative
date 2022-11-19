import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: { flex: 1 },
  description: { color: colors.onyx },
  title: { color: colors.vampireBlack },
  wrapper: {
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingVertical: dimensions[6],
  },
});

export default styles;
