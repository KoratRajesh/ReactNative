import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, stroke } from '@foundation';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors._newColors.divider.dividerWhiteDiv,
    height: stroke['md'],
    width: '100%',
  },
  searchMenu: { height: '100%' },
  searchMenuContainer: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii['sm'],
    flex: 1,
    shadowColor: colors._newColors.common.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  searchMenuList: {
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[1],
  },

  searchMenuWrapper: {
    ...StyleSheet.absoluteFillObject,
    top: dimensions[2],
  },
  searchResults: {
    borderColor: colors._newColors.divider.dividerWhiteDiv,
    borderRadius: 12,
    borderWidth: 1.2,
    maxHeight: 248,
    paddingVertical: dimensions[1],
  },
  selectedButton: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.comicYellow,
    borderRadius: borderRadii['full'],
    height: dimensions[6],
    justifyContent: 'center',
    width: dimensions[6],
  },
  tile: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingVertical: dimensions[3],
  },
  tileLabel: { color: colors._newColors.typography.vampireBlack },
  tileLabelWrapper: { flex: 1 },
  tilePoster: {
    aspectRatio: 32 / 40,
    borderRadius: borderRadii['2xs'],
    height: dimensions[10],
    marginRight: dimensions[4],
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: 20,
  },
});

export default styles;
