import RNFetchBlob from 'rn-fetch-blob';
import {
  getPermissionsAsync,
  requestPermissionsAsync,
  saveToLibraryAsync,
} from 'expo-media-library';

const saveMediaToGallery = async ({ url, type }) => {
  try {
    const result = await getPermissionsAsync();
    if (!result.granted) {
      await requestPermissionsAsync();
    }

    const res = await RNFetchBlob.config({
      fileCache: true,
      appendExt: type === 'video' ? 'mp4' : 'png',
    }).fetch('GET', url);

    // Get the file path
    const filePath = res.path();

    // Save the image to the gallery
    await saveToLibraryAsync(filePath);
    return true;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export default saveMediaToGallery;
