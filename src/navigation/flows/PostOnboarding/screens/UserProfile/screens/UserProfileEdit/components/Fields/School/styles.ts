import { StyleSheet } from 'react-native';
import {
  colors,
  dimensions,
  gridSystem,
  stroke,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  deleteOptionText: { color: colors.cinnabarRed },
  divider: {
    backgroundColor: colors.chillGrey2,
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
  optionText: { color: colors.vampireBlack },
  wrapper: { gap: dimensions[7] },
});

export default styles;
