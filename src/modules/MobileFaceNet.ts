// import NativeMobileFaceNet from '../specs/NativeMobileFaceNet';

export interface FaceComparisonData {
  data: FaceComparisonResult[];
  timeTakenToScanGalleryInSec: string;
  timeTakenToGetDataFromDbInSec: string;
  time: string;
  totalImagesProcessed: string;
}
export interface FaceComparisonResult {
  providedImagePath: string;
  matchedImagePath: string;
  providedFacePath: string;
  matchedFacePath: string;
  score: string;
  timeTakenToProcessEachImageInSec: string;
  photoQuality: Map<string, string | number>;
}

export class MobileFaceNet {
  private static readonly THRESHOLD = 0.8;

  /**
   * Compare two face images and return similarity score
   * @param image1 - Base64 encoded image, file URI, or data URI
   * @param image2 - Base64 encoded image, file URI, or data URI
   * @returns Promise with similarity score (0-1) and match result
   */
  static async compare(image1: string): Promise<FaceComparisonData> {
    try {
      return {
        data: [],
        timeTakenToScanGalleryInSec: '0',
        timeTakenToGetDataFromDbInSec: '0',
        time: '0',
        totalImagesProcessed: '0',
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
    threshold: number
  ): Promise<FaceComparisonData> {
    try {
      return {
        data: [],
        timeTakenToScanGalleryInSec: '0',
        timeTakenToGetDataFromDbInSec: '0',
        time: '0',
        totalImagesProcessed: '0',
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
  static async testFaceDetection(
    image: string
  ): Promise<Map<string, string | number>> {
    try {
      const result = await NativeMobileFaceNet.testFaceDetection(image);
      return result;
    } catch (error) {
      throw new Error(`Face detection failed: ${error}`);
    }
  }
}

export default MobileFaceNet;
