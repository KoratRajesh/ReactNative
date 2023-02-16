import type { GalleryImage } from './galleryImagesReducer';

const convertGalleryMapToArray = (imageMap: Map<string, GalleryImage>) => {
  const imageUrlList: string[] = [];

  imageMap.forEach((imageData) => {
    if ('remoteUrl' in imageData) {
      imageUrlList.push(imageData.remoteUrl);
    }
  });

  return imageUrlList;
};

export default convertGalleryMapToArray;
