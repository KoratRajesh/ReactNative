export interface FaceBoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FaceLandmark {
  x: number;
  y: number;
}

export interface FaceLandmarks {
  leftEye?: FaceLandmark[];
  rightEye?: FaceLandmark[];
  nose?: FaceLandmark[];
  outerLips?: FaceLandmark[];
  innerLips?: FaceLandmark[];
  leftEyebrow?: FaceLandmark[];
  rightEyebrow?: FaceLandmark[];
}

export interface DetectedFace {
  boundingBox: FaceBoundingBox;
  confidence: number;
  faceId: string;
  landmarks?: FaceLandmarks;
}

export interface FaceDetectionResult {
  faces: DetectedFace[];
  success: boolean;
  error?: string;
}

export interface EmbeddingResult {
  providedFacePath: string;
  matchedFacePath: string;
  providedImagePath: string;
  matchedImagePath: string;
  score: string;
  timeTakenToProcessEachImageInSec: string;
  photoQuality: Record<string, any>;
}

export interface FaceComparisonProgress {
  totalProcessed: number;
  successfulProcessed: number;
  failedProcessed: number;
  remainingImages: number;
  progressPercent: number;
  elapsedTimeMs: number;
  totalImages: number;
  queueSize?: number;
  estimatedTimeRemainingMs?: number;
  processedPhotos?: Array<{
    imagePath: string;
    facePath: string;
    success: boolean;
    processingTime: number;
    similarityScore: number;
    error?: string;
  }>;
}

export interface FaceComparisonResult {
  data: EmbeddingResult[];
  time: string;
  totalImagesProcessed: string;
  timeTakenToGetDataFromDbInSec: string;
  finalMemoryUsage?: string;
  finalAvailableMemoryMB?: string;
  timeTakenToScanGalleryInSec: string;
  successfulProcessed: number;
  failedProcessed: number;
  totalProcessingTimeMs: number;
}

export interface PhotoQualityFeatures {
  faceDetectedScore: number;
  faceSizeScore: number;
  faceCenteringScore: number;
  eyeContactScore: number;
  smileScore: number;
  brightnessScore: number;
  sharpnessScore: number;
  groupShotPenalty: number;
  selfiePenalty: number;
  shirtlessPenalty: number;
  backgroundPenalty: number;
  totalScore: number;
  faceCount: number;
  faceSizeRatio: number;
  brightness: number;
  sharpness: number;
  error?: string;
}

export interface ImageProcessingTask {
  imagePath: string;
  index: number;
  providedImagePath: string;
  providedFacePath: string;
  timestamp: number;
}

export interface ProcessingResult {
  imagePath: string;
  index: number;
  embeddings: number[];
  facePath: string;
  processingTime: number;
  success: boolean;
  error?: string;
  providedImagePath: string;
  providedFacePath: string;
  similarityScore: number;
}

export interface ProcessingConfig {
  taskQueueSize: number;
  resultQueueSize: number;
  numProducers: number;
  numConsumers: number;
  numEmbeddingWorkers: number;
  taskTimeoutMs: number;
  resultTimeoutMs: number;
}
