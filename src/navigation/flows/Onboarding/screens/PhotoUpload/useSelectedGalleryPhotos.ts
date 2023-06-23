import { useReducer } from 'react';

export type TransformedData = {
  cloudinary?: string;
  local: string;
  status: 'loading' | 'success' | 'failure' | 'initial';
};

const useSelectedGalleryPhotos = (initialState?: TransformedData) => {
  const [{ selectedPhotos }, togglePhotoSelection] = useReducer(
    reducer,
    [],
    () => createInitialState(initialState)
  );

  const addPhoto = (photoData: TransformedData) => {
    togglePhotoSelection({
      type: 'ADD',
      data: photoData,
    });
  };

  const removePhoto = (photoData: TransformedData) =>
    togglePhotoSelection({
      type: 'REMOVE',
      data: photoData,
    });

  const getSelectedPhotosArray = async () => {
    const cloudinaryList = Array.from(selectedPhotos.values())
      .filter(
        (photoData) =>
          'cloudinary' in photoData && photoData.status === 'success'
      )
      .map((photoData) => photoData.cloudinary);

    return cloudinaryList;
  };

  return {
    selectedPhotos,
    addPhoto,
    removePhoto,
    getSelectedPhotosArray,
  };
};

const createInitialState = (initialState?: TransformedData) => {
  // imageUrls.forEach((url) => {
  //   transformedImageData.set(url, {
  //     local: PLACEHOLDER_IMAGE,
  //     status: 'initial',
  //     cloudinary: PLACEHOLDER_IMAGE
  //   });
  // });
  const transformedImageData = new Map<string, TransformedData>();
  if (initialState) {
    transformedImageData.set(initialState.local, initialState);
  }
  return { selectedPhotos: transformedImageData };
};

const reducer = (
  state: { selectedPhotos: Map<string, TransformedData> },
  { type, data }: { type: 'ADD' | 'REMOVE'; data: TransformedData }
) => {
  const key = data.local;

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
