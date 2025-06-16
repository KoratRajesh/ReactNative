// videoCache.js
import * as FileSystem from 'expo-file-system';

// Helper function to generate a safe file name from a URL
const getFileNameFromUrl = (url) => {
  const urlParts = url.split('/');
  return urlParts[urlParts.length - 1] || 'video.mp4';
};
//maybe we can use this to cache the video instead of react-native-video-cache
export const convertToProxy = async (url: string) => {
  try {
    const fileName = getFileNameFromUrl(url);
    const localPath = `${FileSystem.cacheDirectory}${fileName}`;
    const fileInfo = await FileSystem.getInfoAsync(localPath);

    if (!fileInfo.exists) {
      console.log(`Downloading video: ${url}`);
      await FileSystem.downloadAsync(url, localPath);
    } else {
      console.log(`Using cached video: ${localPath}`);
    }

    return localPath;
  } catch (error) {
    console.error('Error caching video:', error);
    return url; // Fallback to original URL if caching fails
  }
};

export default convertToProxy;
