import { dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: { alignSelf: 'center' },
  reasons: {
    flexDirection: 'row',
    gap: dimensions[2],
    marginLeft: dimensions[4],
  },
  reasonsContainer: { gap: dimensions[5] },
  reportButton: { paddingHorizontal: gridSystem.nestedGrid.horizontalPadding },
  wrapper: {
    gap: dimensions[5],
    marginVertical: dimensions[3],
  },
});

export default styles;
