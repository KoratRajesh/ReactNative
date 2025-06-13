import { NativeModules, Platform } from 'react-native';

const LINKING_ERROR =
  `The FaceDetection module doesn't seem to be linked. Make sure: \n\n` +
  Platform.select({
    ios: "- You have run 'cd ios && pod install'\n",
    default: '',
  }) +
  '- You rebuilt the app after adding the module\n' +
  '- You are not using Expo Go (use Expo Dev Client instead)\n';

const FaceDetectionNative = NativeModules.FaceDetectionModule
  ? NativeModules.FaceDetectionModule
  : new Proxy(
      {},
      {
        get() {
          throw new Error(LINKING_ERROR);
        },
      }
    );

export interface FaceDetectionResult {
  faces: Face[];
  imageWidth: number;
  imageHeight: number;
}

export interface Face {
  boundingBox: BoundingBox;
  landmarks: Landmark[];
  confidence: number;
  embedding?: number[];
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Landmark {
  type: string;
  x: number;
  y: number;
}

export interface FaceSimilarityResult {
  similarity: number;
  isMatch: boolean;
  threshold: number;
}

export class FaceDetectionModule {
  private static isInitialized = false;
  private static initializationPromise: Promise<boolean> | null = null;

  /**
   * Initialize the face detection module
   */
  static async initialize(): Promise<boolean> {
    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    this.initializationPromise = this._performInitialization();
    return this.initializationPromise;
  }

  private static async _performInitialization(): Promise<boolean> {
    try {
      const result = await FaceDetectionNative.initialize();
      this.isInitialized = result;
      return result;
    } catch (error) {
      console.error('FaceDetection initialization failed:', error);
      this.isInitialized = false;
      this.initializationPromise = null;
      throw error;
    }
  }

  /**
   * Check if the module is initialized
   */
  static getInitializationStatus(): boolean {
    return this.isInitialized;
  }

  /**
   * Detect faces in an image
   */
  static async detectFaces(imagePath: string): Promise<FaceDetectionResult> {
    if (!this.isInitialized) {
      throw new Error(
        'FaceDetection module not initialized. Call initialize() first.'
      );
    }
    return FaceDetectionNative.detectFaces(imagePath);
  }

  /**
   * Compare two faces for similarity
   */
  static async compareFaces(
    face1: string | number[],
    face2: string | number[],
    threshold: number = 0.6
  ): Promise<FaceSimilarityResult> {
    if (!this.isInitialized) {
      throw new Error(
        'FaceDetection module not initialized. Call initialize() first.'
      );
    }
    return FaceDetectionNative.compareFaces(face1, face2, threshold);
  }

  /**
   * Extract face embedding from detected face
   */
  static async extractFaceEmbedding(
    imagePath: string,
    boundingBox: BoundingBox
  ): Promise<number[]> {
    if (!this.isInitialized) {
      throw new Error(
        'FaceDetection module not initialized. Call initialize() first.'
      );
    }
    return FaceDetectionNative.extractFaceEmbedding(imagePath, boundingBox);
  }

  /**
   * Detect and extract embeddings for all faces in an image
   */
  static async detectAndExtractFaces(
    imagePath: string
  ): Promise<FaceDetectionResult> {
    if (!this.isInitialized) {
      throw new Error(
        'FaceDetection module not initialized. Call initialize() first.'
      );
    }
    return FaceDetectionNative.detectAndExtractFaces(imagePath);
  }

  /**
   * Set the minimum face detection confidence
   */
  static async setDetectionConfidence(confidence: number): Promise<void> {
    if (!this.isInitialized) {
      throw new Error(
        'FaceDetection module not initialized. Call initialize() first.'
      );
    }
    if (confidence < 0 || confidence > 1) {
      throw new Error('Confidence must be between 0 and 1');
    }
    return FaceDetectionNative.setDetectionConfidence(confidence);
  }

  /**
   * Cleanup resources
   */
  static async cleanup(): Promise<void> {
    if (this.isInitialized) {
      await FaceDetectionNative.cleanup();
      this.isInitialized = false;
      this.initializationPromise = null;
    }
  }

  /**
   * Get module version info
   */
  static getVersion(): string {
    return '1.0.0';
  }

  /**
   * Check if face detection is supported on current platform
   */
  static isSupported(): boolean {
    return Platform.OS === 'ios' || Platform.OS === 'android';
  }
}

export default FaceDetectionModule;
