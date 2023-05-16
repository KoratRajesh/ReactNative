import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  deleteButton: { paddingHorizontal: gridSystem.nestedGrid.horizontalPadding },
  header: { alignSelf: 'center' },
  reasons: {
    flexDirection: 'row',
    gap: dimensions[2],
    marginLeft: dimensions[4],
  },
  reasonsContainer: { gap: dimensions[5] },
  wrapper: {
    gap: dimensions[5],
    marginVertical: dimensions[3],
  },
});

export default styles;
