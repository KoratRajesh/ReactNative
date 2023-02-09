import { StyleSheet } from 'react-native';

import { borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  nonEmptyTile: {
    backgroundColor: colors.titanWhite,
    borderColor: colors.periwinklePurple,
    borderStyle: 'dashed',
    borderWidth: borderWidths.normal,
  },
  subHeading: { color: colors.onyx },
  tile: {
    alignItems: 'center',
    borderRadius: dimensions[2],
    flex: 1,
    height: dimensions[31],
    justifyContent: 'center',
  },
  tileContentWrapper: { alignItems: 'center' },
  tileImage: {
    height: dimensions[13],
    width: dimensions[13],
  },
});

export default styles;
