import { StyleSheet } from 'react-native';
import { colors, dimensions, stroke } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  searchMenuDivider: {
    backgroundColor: colors.chillGrey2,
    height: stroke.md,
    width: '100%',
  },
  searchMenuList: {
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[1],
  },
  searchMenuOption: { paddingVertical: dimensions[3] },
  searchMenuWrapper: {
    ...StyleSheet.absoluteFillObject,
    top: dimensions[2],
  },
});

export default styles;
