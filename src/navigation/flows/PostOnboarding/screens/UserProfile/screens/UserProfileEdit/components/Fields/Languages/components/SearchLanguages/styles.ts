import { colors, dimensions, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  absoluteStyles: {
    alignSelf: 'center',
    position: 'absolute',
    top: 110,
    width: '100%',
    zIndex: 3,
  },
  divider: {
    backgroundColor: colors._newColors.divider.dividerWhiteDiv,
    height: stroke['md'],
    width: '100%',
  },
  searchMenuList: {
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[1],
  },
  searchResults: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: 12,
    elevation: 3,
    maxHeight: 248,
    paddingVertical: dimensions[1],
    shadowColor: colors._newColors.common.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    zIndex: 100,
  },
  tile: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingVertical: dimensions[3],
  },
  tileLabel: { color: colors._newColors.typography.vampireBlack },
  tileLabelWrapper: { flex: 1 },
});

export default styles;
