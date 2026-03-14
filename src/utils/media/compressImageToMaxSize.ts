import * as FileSystem from 'expo-file-system';
import { convertToWebP } from './convertToWebP';

interface CompressImageOptions {
  imagePath: string;
  maxSizeInBytes?: number;
  initialQuality?: number;
  minQuality?: number;
}

/**
 * Compresses an image to a maximum file size by converting to WebP
 * @param imagePath - Path to the image file
 * @param maxSizeInBytes - Maximum file size in bytes (default: 1MB)
 * @param initialQuality - Starting compression quality (default: 0.85)
 * @param minQuality - Minimum quality threshold (default: 0.5)
 * @returns Path to the compressed image
 */
const compressImageToMaxSize = async ({
  imagePath,
  maxSizeInBytes = 1024 * 1024, // 1MB default
  initialQuality = 0.85,
  minQuality = 0.5,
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

    // Pass 1: Convert to WebP at initial quality
    let compressedPath = await convertToWebP({
      imagePath,
      quality: initialQuality,
    });

    const compressedInfo = await FileSystem.getInfoAsync(compressedPath);
    const compressedSize = compressedInfo.exists ? compressedInfo.size || 0 : 0;

    // If we've reached the target size, return the compressed path
    if (compressedSize <= maxSizeInBytes) {
      return compressedPath;
    }

    // Pass 2: If still too large, compress firmly (usually covers edge cases)
    if (initialQuality > minQuality) {
      compressedPath = await convertToWebP({
        imagePath: compressedPath,
        quality: minQuality,
      });
    }

    return compressedPath;
  } catch (error) {
    console.error('Error compressing image:', error);
    // If compression fails, return the original path
    return imagePath;
  }
};

export default compressImageToMaxSize;
