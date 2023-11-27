import { colors, dimensions, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.chillGrey2,
    height: stroke['md'],
    width: '100%',
  },
  homeIllustration: {
    alignSelf: 'center',
    height: 106,
    marginTop: 60,
    width: 120,
  },
  searchMenuList: {
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[1],
  },
  searchResults: {
    backgroundColor: colors.white,
    borderColor: colors.onyx,
    borderRadius: 12,
    borderWidth: 1.2,
    maxHeight: 248,
    paddingVertical: dimensions[1],
  },
  tile: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingVertical: dimensions[3],
  },
  tileLabel: { color: colors.vampireBlack },
  tileLabelWrapper: { flex: 1 },
});

export default styles;
