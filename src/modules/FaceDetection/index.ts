/**
 * Face Detection Module
 *
 * A comprehensive React Native module for face detection and comparison
 * using native implementations with Vision framework (iOS) and ML Kit (Android).
 */

// Main module
export { default as FaceDetectionModule } from './FaceDetectionModule';

// Types
export type {
  FaceDetectionResult,
  Face,
  BoundingBox,
  Landmark,
  FaceSimilarityResult,
} from './FaceDetectionModule';

// Utilities
export * as FaceDetectionUtils from './utils';

// Re-export the main module as default for convenience
export { default } from './FaceDetectionModule';
