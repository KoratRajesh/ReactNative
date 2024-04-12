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

  public calculateSingleGridWidth(margin: number, totalWidth: number): number {
    const singleGridWidth =
      (totalWidth - 2 * margin - (this.totalGrids - 1) * this.gutter) /
      this.totalGrids;
    return singleGridWidth;
  }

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
