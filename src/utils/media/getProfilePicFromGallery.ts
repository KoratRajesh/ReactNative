import getImageFromGallery from './getImageFromGallery';

const getProfilePicFromGallery = async () => {
  const image = await getImageFromGallery({
    pickerOptions: { includeBase64: true },
    cropperOptions: {
      compressImageQuality: 0.8,
      height: 600,
      includeBase64: true,
      width: 600,
      freeStyleCropEnabled: false,
    },
  });

  return image;
};

export default getProfilePicFromGallery;
