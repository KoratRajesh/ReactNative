import { useReducer } from 'react';
import type { TransformedData } from '../../types';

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

  const getStatusArray = () => {
    const statusList = Array.from(selectedPhotos.values()).map(
      (photoData) => photoData.status
    );

    return statusList;
  };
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
    getStatusArray,
  };
};

const createInitialState = (initialState?: TransformedData) => {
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
