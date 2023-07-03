import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const EXPERIMENTAL_BACKGROUND_COLOR = '#D9EEFB';
const EXPERIMENTAL_TILE_BORDER_COLOR = '#B6DDF7';

const styles = StyleSheet.create({
  chipImage: {
    aspectRatio: 1 / 1,
    borderColor: colors.blueL2,
    borderRadius: borderRadii['2xs'],
    borderWidth: borderWidths['thick'],
    height: dimensions[7],
  },
  chipTitle: { color: colors.vampireBlack },
  contentWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  experimentalChipImage: { borderColor: EXPERIMENTAL_TILE_BORDER_COLOR },
  experimentalWrapper: { backgroundColor: EXPERIMENTAL_BACKGROUND_COLOR },
  pendingMatchWrapper: { backgroundColor: colors.darkGreen },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadii['xs'],
    flexDirection: 'row',
    gap: dimensions[1],
    height: dimensions[10],
    padding: dimensions[2],
  },
});

export default styles;
