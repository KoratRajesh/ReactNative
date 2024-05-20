import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bodyImage: {
    aspectRatio: 1 / 1,
    height: dimensions[20],
  },
  emptyBodyContent: {
    alignItems: 'center',
    gap: dimensions[5],
    paddingVertical: dimensions[3],
  },
  emptyBodyText: {
    color: colors._newColors.typography.vampireBlack,
    textAlign: 'center',
    width: gridSystem.nestedGrid.getWidthByColumns(6),
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
