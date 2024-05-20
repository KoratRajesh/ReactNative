import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, stroke } from '@foundation';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors._newColors.monoVariants.chillGrey_2,
    height: stroke['md'],
    width: '100%',
  },
  searchMenuWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[4],
    elevation: 50,
    left: 0,
    maxHeight: dimensions[64],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[1],
    position: 'absolute',
    right: 0,
    top: -dimensions[5],
  },
  searchResultsWrapper: {
    ...StyleSheet.absoluteFillObject,
    top: 64,
    zIndex: 4,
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
  tileLabelWrapper: { flex: 1, marginRight: 16 },
  tilePoster: {
    aspectRatio: 32 / 40,
    borderRadius: borderRadii['2xs'],
    height: dimensions[10],
    marginRight: dimensions[4],
  },
});

export default styles;
