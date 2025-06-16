import {
  getPermissionsAsync,
  requestPermissionsAsync,
  saveToLibraryAsync,
} from 'expo-media-library';

const saveLocalImageInGallery = async ({ filePathUri }) => {
  try {
    const result = await getPermissionsAsync();
    if (!result.granted) {
      await requestPermissionsAsync();
    }
    // Save the image to the gallery
    await saveToLibraryAsync(filePathUri);
    return true;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export default saveLocalImageInGallery;
