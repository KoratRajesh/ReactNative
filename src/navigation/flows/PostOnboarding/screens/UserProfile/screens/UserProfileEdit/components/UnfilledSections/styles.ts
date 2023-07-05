import { StyleSheet } from 'react-native';

import { borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: { gap: dimensions[4] },
  ctaWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: dimensions[2],
    marginBottom: dimensions[2],
    marginTop: dimensions[8],
  },
  listWrapper: {
    columnGap: dimensions[3],
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: dimensions[4],
  },
  nonEmptyTile: {
    backgroundColor: colors.white,
    borderColor: colors.transparent,

    borderWidth: borderWidths.normal,
  },
  subHeading: { color: colors.onyx },
  tile: {
    alignItems: 'flex-start',
    borderRadius: dimensions[2],
    flex: 1,
    height: dimensions[33],
    justifyContent: 'flex-start',
    minWidth: '33%',
    paddingLeft: dimensions[3],
  },
  tileImage: {
    alignSelf: 'flex-start',
    height: dimensions[13],
    marginTop: dimensions[4],
    width: dimensions[13],
  },
  wrapper: { gap: dimensions[7], marginTop: dimensions[8] },
});

export default styles;
