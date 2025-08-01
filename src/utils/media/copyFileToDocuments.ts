import { SaveFormat, manipulateAsync } from 'expo-image-manipulator';
import { Platform } from 'react-native';

/**
 * Copies a file to the app's documents directory for persistent storage
 * This is especially important on iOS where temporary files get cleaned up
 */
export const copyFileToDocuments = async (
  sourcePath: string
): Promise<string> => {
  try {
    const res = await manipulateAsync(sourcePath, [], {
      format: SaveFormat.JPEG,
    });
    return res.uri.startsWith('file://') ? res.uri : `file://${res.uri}`;
  } catch (error) {
    console.error('Error copying file to documents:', error);
    // Fallback to original path if copying fails
    return sourcePath;
  }
};

/**
 * Checks if a file path is a temporary file that might get cleaned up
 */
export const isTemporaryFile = (filePath: string): boolean => {
  if (Platform.OS !== 'ios') {
    return false;
  }

  const cleanPath = filePath.replace('file://', '');

  // Check if it's in a temporary directory
  return (
    cleanPath.includes('/tmp/') ||
    cleanPath.includes('/var/folders/') ||
    cleanPath.includes('/private/var/folders/')
  );
};
