import { Dimensions, Platform } from 'react-native';

import dimensions from './dimensions';

const SCREEN_WIDTH = Dimensions.get('screen').width;

const getGridLayout = ({
  horizontalPadding,
  gutterGap,
  totalColumns = 6,
  width,
}: {
  horizontalPadding: number;
  gutterGap: number;
  totalColumns?: number;
  width: number;
}) => {
  const totalGutterSpace = (totalColumns - 1) * gutterGap;
  const totalHorizontalPaddingSpace = 2 * horizontalPadding;
  const columnWidth =
    (width - totalHorizontalPaddingSpace - totalGutterSpace) / totalColumns;

  return {
    horizontalPadding,
    gutterGap,
    columnWidth,

    /**
     * @description Gets the width for an item based on the number of columns it occupies.
     */
    getWidthByColumns: (columnsFilledCount: number) => {
      return (
        columnsFilledCount * columnWidth + (columnsFilledCount - 1) * gutterGap
      );
    },
  };
};

const gridSystem = {
  getGridLayout,

  /** @description The top level grid used for defining screen layout */
  screenGrid: getGridLayout({
    horizontalPadding: dimensions[5],
    width: SCREEN_WIDTH,
    gutterGap: Platform.select({
      ios: dimensions[3] + dimensions['px'],
      android: dimensions[4],
      default: dimensions[4],
    }),
  }),

  /** @description The grid used within another grid. */
  nestedGrid: getGridLayout({
    horizontalPadding: dimensions[5],
    width: SCREEN_WIDTH - 2 * dimensions[5],
    gutterGap: Platform.select({
      ios: dimensions[2.5] + dimensions['px'],
      android: dimensions[3.5],
      default: dimensions[3.5],
    }),
  }),

  gridTile: { padding: dimensions[4] },
  threeItemGridTile: { padding: dimensions[3] },
} as const;

export { gridSystem };
