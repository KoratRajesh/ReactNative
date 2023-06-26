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

  const updatePhoto = (photoData: TransformedData) =>
    togglePhotoSelection({
      type: 'UPDATE',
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
  const getProfilePhoto = () => {
    const localProfilePhoto = Array.from(selectedPhotos.values())[0].local;
    return localProfilePhoto;
  };

  return {
    addPhoto,
    getProfilePhoto,
    getSelectedPhotosArray,
    getStatusArray,
    removePhoto,
    selectedPhotos,
    updatePhoto,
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
  { type, data }: { type: 'ADD' | 'REMOVE' | 'UPDATE'; data: TransformedData }
) => {
  const key = data.uuid;

  switch (type) {
    case 'ADD':
      state.selectedPhotos.set(key, data);
      return { ...state };
    case 'REMOVE':
      state.selectedPhotos.delete(key);
      return { ...state };
    case 'UPDATE':
      state.selectedPhotos.set(key, data);
      return { ...state };
  }
};

export default useSelectedGalleryPhotos;
