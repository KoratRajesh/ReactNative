import { Dimensions, Platform } from 'react-native';

import { dimensions } from './dimensions';

const TOTAL_COLUMNS = 6;

const gridSystem = {
  /** @description The top level grid used for defining screen layout */
  screenGrid: (() => {
    const horizontalPadding = dimensions[5];
    const gutterGap = Platform.select({
      ios: dimensions[3] + dimensions['px'],
      android: dimensions[4],
    }) as number;

    const screenWidth = Dimensions.get('screen').width;
    const totalGutterSpace = (TOTAL_COLUMNS - 1) * gutterGap;
    const totalHorizontalPaddingSpace = 2 * horizontalPadding;
    const columnWidth =
      (screenWidth - totalHorizontalPaddingSpace - totalGutterSpace) /
      TOTAL_COLUMNS;

    return {
      horizontalPadding,
      gutterGap,
      columnWidth,

      /**
       * @description Gets the width for an item based on the number of columns it occupies.
       */
      getWidthByColumns: (columnsFilledCount: number) => {
        return (
          columnsFilledCount * columnWidth +
          (columnsFilledCount - 1) * gutterGap
        );
      },
    };
  })(),

  /** @description The grid used within another grid. */
  nestedGrid: {
    horizontalPadding: dimensions[5],
    gutterGap: Platform.select({
      ios: dimensions[2.5] + dimensions['px'],
      android: dimensions[3.5],
    }) as number,
  },

  gridTile: { padding: dimensions[4] },
  threeItemGridTile: { padding: dimensions[3] },
};

export { gridSystem };
