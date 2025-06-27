import {
  DetectedFace,
  FaceComparisonProgress,
  FaceComparisonResult,
  FaceDetectionResult,
  PhotoQualityFeatures,
} from './types';
import { NativeEventEmitter, NativeModules, Platform } from 'react-native';

const { MobileFaceNetModule } = NativeModules;

class MobileFaceNetService {
  private static instance: MobileFaceNetService;
  private eventEmitter: NativeEventEmitter;

  private constructor() {
    this.eventEmitter = new NativeEventEmitter(MobileFaceNetModule);
  }

  static getInstance(): MobileFaceNetService {
    if (!MobileFaceNetService.instance) {
      MobileFaceNetService.instance = new MobileFaceNetService();
    }
    return MobileFaceNetService.instance;
  }

  /**
   * Compare a provided image with gallery images to find similar faces
   */
  async compare(providedImagePath: string): Promise<FaceComparisonResult> {
    try {
      if (!MobileFaceNetModule) {
        throw new Error('MobileFaceNetModule not available');
      }

      const result = await MobileFaceNetModule.compare(providedImagePath);
      return result;
    } catch (error) {
      console.error('Face comparison error:', error);
      throw error;
    }
  }

  /**
   * Listen to face comparison progress events
   */
  onProgress(callback: (progress: FaceComparisonProgress) => void): () => void {
    const subscription = this.eventEmitter.addListener(
      'FaceComparisonProgress',
      callback
    );
    return () => subscription.remove();
  }

  /**
   * Listen to face comparison start events
   */
  onStarted(callback: (data: any) => void): () => void {
    const subscription = this.eventEmitter.addListener(
      'FaceComparisonStarted',
      callback
    );
    return () => subscription.remove();
  }

  /**
   * Listen to face comparison error events
   */
  onError(callback: (error: any) => void): () => void {
    const subscription = this.eventEmitter.addListener(
      'FaceComparisonError',
      callback
    );
    return () => subscription.remove();
  }

  /**
   * Get photo quality analysis for an image
   */
  async getPhotoQuality(imagePath: string): Promise<PhotoQualityFeatures> {
    try {
      if (!MobileFaceNetModule.getPhotoQuality) {
        throw new Error('Photo quality analysis not available');
      }

      const result = await MobileFaceNetModule.getPhotoQuality(imagePath);
      return result;
    } catch (error) {
      console.error('Photo quality analysis error:', error);
      throw error;
    }
  }

  /**
   * Detect faces in an image
   */
  async detectFaces(imagePath: string): Promise<FaceDetectionResult> {
    try {
      if (!MobileFaceNetModule.detectFaces) {
        throw new Error('Face detection not available');
      }

      const result = await MobileFaceNetModule.detectFaces(imagePath);
      return result;
    } catch (error) {
      console.error('Face detection error:', error);
      throw error;
    }
  }

  /**
   * Validate if an image is suitable for profile photo
   */
  async validateProfileImage(imagePath: string): Promise<{
    isValid: boolean;
    hasFace: boolean;
    faceCount: number;
    confidence: number;
    qualityScore: number;
    error?: string;
  }> {
    try {
      const [detectionResult, qualityResult] = await Promise.all([
        this.detectFaces(imagePath),
        this.getPhotoQuality(imagePath),
      ]);

      if (!detectionResult.success) {
        return {
          isValid: false,
          hasFace: false,
          faceCount: 0,
          confidence: 0,
          qualityScore: 0,
          error: detectionResult.error,
        };
      }

      const faceCount = detectionResult.faces.length;
      const hasFace = faceCount > 0;
      const confidence = hasFace
        ? Math.max(...detectionResult.faces.map((f) => f.confidence))
        : 0;
      const qualityScore = qualityResult.totalScore;

      // Profile photo should have exactly one face with high confidence and good quality
      const isValid = faceCount === 1 && confidence > 0.7 && qualityScore > 5;

      return {
        isValid,
        hasFace,
        faceCount,
        confidence,
        qualityScore,
      };
    } catch (error) {
      return {
        isValid: false,
        hasFace: false,
        faceCount: 0,
        confidence: 0,
        qualityScore: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get the largest face in the image (usually the main subject)
   */
  async getLargestFace(imagePath: string): Promise<DetectedFace | null> {
    try {
      const result = await this.detectFaces(imagePath);

      if (!result.success || result.faces.length === 0) {
        return null;
      }

      // Find the face with the largest bounding box area
      return result.faces.reduce((largest, current) => {
        const largestArea =
          largest.boundingBox.width * largest.boundingBox.height;
        const currentArea =
          current.boundingBox.width * current.boundingBox.height;
        return currentArea > largestArea ? current : largest;
      });
    } catch (error) {
      console.error('Error getting largest face:', error);
      return null;
    }
  }

  /**
   * Check if image contains a single face (for profile photos)
   */
  async hasSingleFace(imagePath: string): Promise<boolean> {
    try {
      const result = await this.detectFaces(imagePath);
      return result.success && result.faces.length === 1;
    } catch (error) {
      console.error('Error checking single face:', error);
      return false;
    }
  }

  /**
   * Cleanup resources
   */
  async cleanup(): Promise<void> {
    try {
      if (MobileFaceNetModule.cleanup) {
        await MobileFaceNetModule.cleanup();
      }
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  }

  /**
   * Check if the module is available on the current platform
   */
  isAvailable(): boolean {
    return !!MobileFaceNetModule;
  }

  /**
   * Get platform-specific information
   */
  getPlatformInfo(): {
    platform: string;
    available: boolean;
    version?: string;
  } {
    return {
      platform: Platform.OS,
      available: this.isAvailable(),
      version: Platform.Version?.toString(),
    };
  }
}

export default MobileFaceNetService.getInstance();
