import { StyleSheet } from 'react-native';
import {
  borderWidths,
  colors,
  dimensions,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  contentWrapper: { gap: dimensions[4] },
  listWrapper: {
    columnGap: dimensions[3],
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: dimensions[4],
  },
  nonEmptyTile: {
    backgroundColor: colors.titanWhite,
    borderColor: colors.periwinklePurple,
    borderStyle: 'dashed',
    borderWidth: borderWidths.normal,
    gap: dimensions[2],
  },
  subHeading: { color: colors.onyx },
  tile: {
    alignItems: 'center',
    borderRadius: dimensions[2],
    flex: 1,
    height: dimensions[31],
    justifyContent: 'center',
    minWidth: '33%',
  },
  tileImage: {
    height: dimensions[13],
    width: dimensions[13],
  },
  wrapper: { gap: dimensions[7] },
});

export default styles;
