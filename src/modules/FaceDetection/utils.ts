import { BoundingBox, Face, FaceDetectionResult } from './FaceDetectionModule';

/**
 * Utility functions for face detection operations
 */

/**
 * Calculate the area of a face bounding box
 */
export const calculateFaceArea = (boundingBox: BoundingBox): number => {
  return boundingBox.width * boundingBox.height;
};

/**
 * Get the largest face from detection results
 */
export const getLargestFace = (faces: Face[]): Face | null => {
  if (faces.length === 0) return null;

  return faces.reduce((largest, current) => {
    const largestArea = calculateFaceArea(largest.boundingBox);
    const currentArea = calculateFaceArea(current.boundingBox);
    return currentArea > largestArea ? current : largest;
  });
};

/**
 * Filter faces by minimum confidence
 */
export const filterFacesByConfidence = (
  faces: Face[],
  minConfidence: number
): Face[] => {
  return faces.filter((face) => face.confidence >= minConfidence);
};

/**
 * Filter faces by minimum size
 */
export const filterFacesBySize = (
  faces: Face[],
  minWidth: number,
  minHeight: number
): Face[] => {
  return faces.filter(
    (face) =>
      face.boundingBox.width >= minWidth && face.boundingBox.height >= minHeight
  );
};

/**
 * Sort faces by confidence (highest first)
 */
export const sortFacesByConfidence = (faces: Face[]): Face[] => {
  return [...faces].sort((a, b) => b.confidence - a.confidence);
};

/**
 * Sort faces by size (largest first)
 */
export const sortFacesBySize = (faces: Face[]): Face[] => {
  return [...faces].sort((a, b) => {
    const areaA = calculateFaceArea(a.boundingBox);
    const areaB = calculateFaceArea(b.boundingBox);
    return areaB - areaA;
  });
};

/**
 * Calculate the center point of a face
 */
export const getFaceCenter = (
  boundingBox: BoundingBox
): { x: number; y: number } => {
  return {
    x: boundingBox.x + boundingBox.width / 2,
    y: boundingBox.y + boundingBox.height / 2,
  };
};

/**
 * Check if a point is inside a face bounding box
 */
export const isPointInFace = (
  point: { x: number; y: number },
  boundingBox: BoundingBox
): boolean => {
  return (
    point.x >= boundingBox.x &&
    point.x <= boundingBox.x + boundingBox.width &&
    point.y >= boundingBox.y &&
    point.y <= boundingBox.y + boundingBox.height
  );
};

/**
 * Calculate the distance between two face centers
 */
export const getDistanceBetweenFaces = (face1: Face, face2: Face): number => {
  const center1 = getFaceCenter(face1.boundingBox);
  const center2 = getFaceCenter(face2.boundingBox);

  const deltaX = center2.x - center1.x;
  const deltaY = center2.y - center1.y;

  return Math.sqrt(deltaX * deltaX + deltaY * deltaY);
};

/**
 * Check if two faces overlap
 */
export const doFacesOverlap = (face1: Face, face2: Face): boolean => {
  const box1 = face1.boundingBox;
  const box2 = face2.boundingBox;

  return !(
    box1.x + box1.width < box2.x ||
    box2.x + box2.width < box1.x ||
    box1.y + box1.height < box2.y ||
    box2.y + box2.height < box1.y
  );
};

/**
 * Calculate overlap percentage between two faces
 */
export const calculateFaceOverlap = (face1: Face, face2: Face): number => {
  if (!doFacesOverlap(face1, face2)) return 0;

  const box1 = face1.boundingBox;
  const box2 = face2.boundingBox;

  const overlapX = Math.max(
    0,
    Math.min(box1.x + box1.width, box2.x + box2.width) -
      Math.max(box1.x, box2.x)
  );
  const overlapY = Math.max(
    0,
    Math.min(box1.y + box1.height, box2.y + box2.height) -
      Math.max(box1.y, box2.y)
  );

  const overlapArea = overlapX * overlapY;
  const area1 = calculateFaceArea(box1);
  const area2 = calculateFaceArea(box2);
  const unionArea = area1 + area2 - overlapArea;

  return unionArea > 0 ? overlapArea / unionArea : 0;
};

/**
 * Remove duplicate/overlapping faces
 */
export const removeDuplicateFaces = (
  faces: Face[],
  overlapThreshold: number = 0.3
): Face[] => {
  const sortedFaces = sortFacesByConfidence(faces);
  const uniqueFaces: Face[] = [];

  for (const face of sortedFaces) {
    const isUnique = !uniqueFaces.some(
      (existingFace) =>
        calculateFaceOverlap(face, existingFace) > overlapThreshold
    );

    if (isUnique) {
      uniqueFaces.push(face);
    }
  }

  return uniqueFaces;
};

/**
 * Normalize bounding box coordinates to relative values (0-1)
 */
export const normalizeBoundingBox = (
  boundingBox: BoundingBox,
  imageWidth: number,
  imageHeight: number
): BoundingBox => {
  return {
    x: boundingBox.x / imageWidth,
    y: boundingBox.y / imageHeight,
    width: boundingBox.width / imageWidth,
    height: boundingBox.height / imageHeight,
  };
};

/**
 * Denormalize bounding box coordinates from relative values (0-1) to absolute
 */
export const denormalizeBoundingBox = (
  normalizedBox: BoundingBox,
  imageWidth: number,
  imageHeight: number
): BoundingBox => {
  return {
    x: normalizedBox.x * imageWidth,
    y: normalizedBox.y * imageHeight,
    width: normalizedBox.width * imageWidth,
    height: normalizedBox.height * imageHeight,
  };
};

/**
 * Expand bounding box by a percentage
 */
export const expandBoundingBox = (
  boundingBox: BoundingBox,
  expansionFactor: number,
  imageWidth?: number,
  imageHeight?: number
): BoundingBox => {
  const widthExpansion = boundingBox.width * expansionFactor;
  const heightExpansion = boundingBox.height * expansionFactor;

  let newBox = {
    x: boundingBox.x - widthExpansion / 2,
    y: boundingBox.y - heightExpansion / 2,
    width: boundingBox.width + widthExpansion,
    height: boundingBox.height + heightExpansion,
  };

  // Clamp to image boundaries if provided
  if (imageWidth && imageHeight) {
    newBox.x = Math.max(0, newBox.x);
    newBox.y = Math.max(0, newBox.y);
    newBox.width = Math.min(newBox.width, imageWidth - newBox.x);
    newBox.height = Math.min(newBox.height, imageHeight - newBox.y);
  }

  return newBox;
};

/**
 * Convert face detection result to a summary object
 */
export const createDetectionSummary = (result: FaceDetectionResult) => {
  const faces = result.faces;
  const validFaces = filterFacesByConfidence(faces, 0.5);
  const largestFace = getLargestFace(validFaces);

  return {
    totalFaces: faces.length,
    validFaces: validFaces.length,
    averageConfidence:
      faces.length > 0
        ? faces.reduce((sum, face) => sum + face.confidence, 0) / faces.length
        : 0,
    largestFaceArea: largestFace
      ? calculateFaceArea(largestFace.boundingBox)
      : 0,
    imageSize: {
      width: result.imageWidth,
      height: result.imageHeight,
      aspectRatio: result.imageWidth / result.imageHeight,
    },
    hasEmbeddings: faces.some((face) => face.embedding !== undefined),
  };
};

/**
 * Validate embedding array
 */
export const isValidEmbedding = (
  embedding: number[] | undefined
): embedding is number[] => {
  return (
    Array.isArray(embedding) &&
    embedding.length === 128 &&
    embedding.every((value) => typeof value === 'number' && !isNaN(value))
  );
};

/**
 * Calculate embedding similarity (alternative to cosine similarity)
 */
export const calculateEuclideanDistance = (
  embedding1: number[],
  embedding2: number[]
): number => {
  if (embedding1.length !== embedding2.length) {
    throw new Error('Embeddings must have the same length');
  }

  let sum = 0;
  for (let i = 0; i < embedding1.length; i++) {
    const diff = embedding1[i] - embedding2[i];
    sum += diff * diff;
  }

  return Math.sqrt(sum);
};

/**
 * Normalize embedding to unit vector
 */
export const normalizeEmbedding = (embedding: number[]): number[] => {
  const magnitude = Math.sqrt(
    embedding.reduce((sum, value) => sum + value * value, 0)
  );

  if (magnitude === 0) {
    return embedding.slice(); // Return copy if zero vector
  }

  return embedding.map((value) => value / magnitude);
};

/**
 * Face detection statistics
 */
export const calculateDetectionStats = (
  results: FaceDetectionResult[]
): {
  totalImages: number;
  totalFaces: number;
  averageFacesPerImage: number;
  imagesWithFaces: number;
  imagesWithoutFaces: number;
  averageConfidence: number;
} => {
  const totalImages = results.length;
  const totalFaces = results.reduce(
    (sum, result) => sum + result.faces.length,
    0
  );
  const imagesWithFaces = results.filter(
    (result) => result.faces.length > 0
  ).length;
  const imagesWithoutFaces = totalImages - imagesWithFaces;

  const allFaces = results.flatMap((result) => result.faces);
  const averageConfidence =
    allFaces.length > 0
      ? allFaces.reduce((sum, face) => sum + face.confidence, 0) /
        allFaces.length
      : 0;

  return {
    totalImages,
    totalFaces,
    averageFacesPerImage: totalImages > 0 ? totalFaces / totalImages : 0,
    imagesWithFaces,
    imagesWithoutFaces,
    averageConfidence,
  };
};

export default {
  calculateFaceArea,
  getLargestFace,
  filterFacesByConfidence,
  filterFacesBySize,
  sortFacesByConfidence,
  sortFacesBySize,
  getFaceCenter,
  isPointInFace,
  getDistanceBetweenFaces,
  doFacesOverlap,
  calculateFaceOverlap,
  removeDuplicateFaces,
  normalizeBoundingBox,
  denormalizeBoundingBox,
  expandBoundingBox,
  createDetectionSummary,
  isValidEmbedding,
  calculateEuclideanDistance,
  normalizeEmbedding,
  calculateDetectionStats,
};
