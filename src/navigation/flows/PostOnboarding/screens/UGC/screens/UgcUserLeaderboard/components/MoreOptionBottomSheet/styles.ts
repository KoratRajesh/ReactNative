import { colors, dimensions, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: stroke['md'],
  },
  menuOption: {
    paddingVertical: dimensions[4],
  },
  menuSheetWrap: {
    paddingHorizontal: dimensions[5],
  },
  optionText: { color: colors.typography.vampireBlack },
});

export default styles;
