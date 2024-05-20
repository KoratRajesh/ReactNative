import { StyleSheet } from 'react-native';

import { borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: { gap: dimensions[4] },
  ctaWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  listWrapper: {
    columnGap: dimensions[3],
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: dimensions[4],
  },
  nonEmptyTile: {
    backgroundColor: colors._newColors.common.white,
    borderColor: colors._newColors.common.transparent,

    borderWidth: borderWidths.normal,
  },
  subHeading: { color: colors._newColors.typography.onyx },
  tile: {
    alignItems: 'flex-start',
    borderRadius: dimensions[3],
    flex: 1,
    gap: dimensions[7],
    justifyContent: 'flex-start',
    minWidth: '33%',
    padding: dimensions[4],
  },
  tileImage: {
    alignSelf: 'flex-start',
    height: dimensions[13],
    width: dimensions[13],
  },
  wrapper: { gap: dimensions[7] },
});

export default styles;
