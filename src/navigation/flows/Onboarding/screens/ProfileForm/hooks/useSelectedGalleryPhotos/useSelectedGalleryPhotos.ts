import { useReducer } from 'react';

import type { TransformedData } from './types';

const useSelectedGalleryPhotos = (initialPhotoUrls: string[]) => {
  const [{ selectedPhotos }, togglePhotoSelection] = useReducer(
    reducer,
    initialPhotoUrls,
    createInitialState
  );

  const addPhoto = (photoData: TransformedData) =>
    togglePhotoSelection({
      type: 'ADD',
      data: photoData,
    });

  const removePhoto = (photoData: TransformedData) =>
    togglePhotoSelection({
      type: 'REMOVE',
      data: photoData,
    });

  const getSelectedPhotosArray = async () => {
    const urlList: string[] = [];
    for (const [, photoData] of selectedPhotos) {
      /**
       * `urlPromise` field will exist only if the image is added by the user in
       * current session. Otherwise, it will contain `url` field.
       */

      if ('url' in photoData) {
        urlList.push(photoData.url);
        continue;
      }

      if ('urlPromise' in photoData) {
        const url = await photoData.urlPromise;
        urlList.push(url);
      }
    }

    return urlList;
  };

  return {
    selectedPhotos,
    addPhoto,
    removePhoto,
    getSelectedPhotosArray,
  };
};

const createInitialState = (imageUrls: string[]) => {
  const transformedImageData = new Map<string, TransformedData>();
  imageUrls.forEach((url) => {
    transformedImageData.set(url, { url });
  });

  return { selectedPhotos: transformedImageData };
};

const reducer = (
  state: { selectedPhotos: Map<string, TransformedData> },
  { type, data }: { type: 'ADD' | 'REMOVE'; data: TransformedData }
) => {
  const key = 'localPath' in data ? data.localPath : data.url;

  switch (type) {
    case 'ADD':
      state.selectedPhotos.set(key, data);
      return { ...state };
    case 'REMOVE':
      state.selectedPhotos.delete(key);
      return { ...state };
  }
};

export default useSelectedGalleryPhotos;
