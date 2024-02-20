import { Dimensions } from 'react-native';

const deviceWidth = Dimensions.get('window').width;
export const gutter = 17;
const totalGrids = 8;
export const calculateItemWitdh = (
  margin: number,
  grids: number,
  totalWidth = deviceWidth
) => {
  const singleGridWidth =
    (totalWidth - 2 * margin - (totalGrids - 1) * gutter) / totalGrids;

  return singleGridWidth * grids + (grids - 1) * gutter;
};
