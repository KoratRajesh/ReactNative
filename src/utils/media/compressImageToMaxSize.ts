import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';
import { embedExif, readExif } from './exifUtils';

interface CompressImageOptions {
  imagePath: string;
  maxSizeInBytes?: number;
  initialQuality?: number;
  minQuality?: number;
}

/**
 * Compresses an image to a maximum file size by iteratively reducing quality
 * @param imagePath - Path to the image file
 * @param maxSizeInBytes - Maximum file size in bytes (default: 1MB)
 * @param initialQuality - Starting compression quality (default: 0.9)
 * @param minQuality - Minimum quality threshold (default: 0.3)
 * @returns Path to the compressed image
 */
const compressImageToMaxSize = async ({
  imagePath,
  maxSizeInBytes = 1024 * 1024, // 1MB default
  initialQuality = 0.9,
  minQuality = 0.3,
}: CompressImageOptions): Promise<string> => {
  try {
    // Check initial file size
    const fileInfo = await FileSystem.getInfoAsync(imagePath);
    if (!fileInfo.exists) {
      console.error('Image file does not exist');
      return imagePath;
    }
    const fileSizeInBytes = fileInfo.size || 0;

    // If already under the limit, return the original path
    if (fileSizeInBytes <= maxSizeInBytes) {
      return imagePath;
    }

    // Read EXIF before compression loop — manipulateAsync strips it on every pass
    const exifBytes = await readExif(imagePath);

    let currentQuality = initialQuality;
    let compressedPath = imagePath;
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts && currentQuality >= minQuality) {
      // Compress the image programmatically without opening any UI
      const compressed = await ImageManipulator.manipulateAsync(
        imagePath,
        [], // No transformations, just compression
        {
          compress: currentQuality,
          format: ImageManipulator.SaveFormat.JPEG,
        }
      );

      compressedPath = compressed.uri;

      // Check the new file size
      const compressedInfo = await FileSystem.getInfoAsync(compressedPath);
      const compressedSize = compressedInfo.exists
        ? compressedInfo.size || 0
        : 0;

      // If we've reached the target size, return the compressed path
      if (compressedSize <= maxSizeInBytes) {
        return compressedPath;
      }

      // Reduce quality for next iteration
      currentQuality -= 0.1;
      attempts++;
    }

    // Re-embed EXIF into the final compressed output
    if (exifBytes) {
      await embedExif(compressedPath, exifBytes);
    }

    // Return the best we could achieve
    return compressedPath;
  } catch (error) {
    console.error('Error compressing image:', error);
    // If compression fails, return the original path
    return imagePath;
  }
};

export default compressImageToMaxSize;
