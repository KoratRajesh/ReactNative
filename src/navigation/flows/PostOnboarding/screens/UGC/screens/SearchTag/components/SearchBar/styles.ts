import { StyleSheet } from 'react-native';

import { colors, dimensions, stroke } from '@foundation';

const styles = StyleSheet.create({
  chipWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 20,
    width: '100%',
  },
  searchMenuDivider: {
    backgroundColor: colors.chillGrey2,
    height: stroke.md,
    width: '100%',
  },
  searchMenuList: {
    maxHeight: 288,
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[1],
  },
  searchMenuOption: { paddingVertical: dimensions[3] },
});

export default styles;
