import { Dimensions } from 'react-native';

class DesignSystem {
  public screenHeight: number;
  public screenWidth: number;
  public gutter: number;
  public totalGrids: number;

  constructor() {
    this.screenHeight = Dimensions.get('window').height;
    this.screenWidth = Dimensions.get('window').width;
    this.gutter = 17;
    this.totalGrids = 8;
  }

  /**
   * Calculate the width of a single grid based on the margin, total width, total grids, and gutter.
   *
   * @param {number} margin - The margin to be left on each side of the container
   * @param {number} totalWidth - The total width to calculate from
   * @return {number} The width of a single grid
   */
  public calculateSingleGridWidth(margin: number, totalWidth: number): number {
    const singleGridWidth =
      (totalWidth - 2 * margin - (this.totalGrids - 1) * this.gutter) /
      this.totalGrids;
    return singleGridWidth;
  }

  /**
   * Calculate the total width based on the number of grids and margin.
   *
   * @param {number} margin - the margin to be left on each side of the container
   * @param {number} grids - the number of grids
   * @param {number} totalWidth - the total width of the container (default: this.screenWidth)
   * @return {number} the calculated total width
   */
  public calculateWidthByColumns(
    margin: number,
    grids: number,
    totalWidth: number = this.screenWidth
  ): number {
    const singleGridWidth = this.calculateSingleGridWidth(margin, totalWidth);
    const width = singleGridWidth * grids + (grids - 1) * this.gutter;
    return width;
  }
}

export default DesignSystem;
