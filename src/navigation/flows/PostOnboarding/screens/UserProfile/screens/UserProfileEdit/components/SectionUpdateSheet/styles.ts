import { colors, dimensions, gridSystem, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  deleteOptionText: { color: colors.semantics.cinnamonRed },
  divider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: stroke['md'],
  },
  menu: {
    paddingBottom: dimensions[3],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingTop: dimensions[2],
  },
  menuOption: {
    alignItems: 'center',
    paddingVertical: dimensions[4],
  },
  optionText: { color: colors.typography.vampireBlack },
  wrapper: {
    flex: 1,
  },
});

export default styles;
