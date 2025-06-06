import NativeMobileFaceNet from '../specs/NativeMobileFaceNet';

export interface FaceComparisonResult {
  similarity: number;
  isMatch: boolean;
}

export class MobileFaceNet {
  private static readonly THRESHOLD = 0.8;

  /**
   * Compare two face images and return similarity score
   * @param image1 - Base64 encoded image, file URI, or data URI
   * @param image2 - Base64 encoded image, file URI, or data URI
   * @returns Promise with similarity score (0-1) and match result
   */
  static async compare(image1: string, image2: string): Promise<FaceComparisonResult> {
    try {
      const similarity = await NativeMobileFaceNet.compare(image1, image2);
      return {
        similarity,
        isMatch: similarity >= this.THRESHOLD,
      };
    } catch (error) {
      throw new Error(`Face comparison failed: ${error}`);
    }
  }

  /**
   * Compare two face images with custom threshold
   * @param image1 - Base64 encoded image, file URI, or data URI
   * @param image2 - Base64 encoded image, file URI, or data URI
   * @param threshold - Custom threshold for match detection (0-1)
   * @returns Promise with similarity score and match result
   */
  static async compareWithThreshold(
    image1: string,
    image2: string,
    threshold: number,
  ): Promise<FaceComparisonResult> {
    try {
      const similarity = await NativeMobileFaceNet.compare(image1, image2);
      return {
        similarity,
        isMatch: similarity >= threshold,
      };
    } catch (error) {
      throw new Error(`Face comparison failed: ${error}`);
    }
  }

  /**
   * Get the default threshold used for face matching
   * @returns The default threshold value
   */
  static getDefaultThreshold(): number {
    return this.THRESHOLD;
  }
}

export default MobileFaceNet; 