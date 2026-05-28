import { colors, dimensions, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    width: '100%',
    zIndex: 100,
  },
  divider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: stroke['md'],
    width: '100%',
  },
  searchMenuList: {
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[1],
  },
  searchResults: {
    backgroundColor: colors.common.white,
    borderRadius: 12,
    elevation: 3,
    maxHeight: 248,
    paddingVertical: dimensions[1],
    shadowColor: colors.common.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    width: '100%',
    zIndex: 100,
  },
  searchResultsAbsolute: {
    left: 0,
    position: 'absolute',
    right: 0,
    top: 52,
    zIndex: 100,
  },
  tile: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingVertical: dimensions[3],
  },
  tileLabel: { color: colors.typography.vampireBlack },
  tileLabelWrapper: { flex: 1 },
});

export default styles;
