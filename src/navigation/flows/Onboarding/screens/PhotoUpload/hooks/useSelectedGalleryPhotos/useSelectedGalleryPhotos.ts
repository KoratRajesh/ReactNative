import { UserMedia } from '@types';
import { useReducer } from 'react';
import type { TransformedData } from '../../types';

const useSelectedGalleryPhotos = (initialState?: TransformedData[]) => {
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

  const addMultiplePhotos = (photoData: TransformedData[]) => {
    togglePhotoSelection({
      type: 'ADD_MULTIPLE',
      data: photoData[0],
      multipleImages: photoData,
    });
  };

  const removePhoto = (photoData: TransformedData) =>
    togglePhotoSelection({
      type: 'REMOVE',
      data: photoData,
    });
  const reArrangePhotos = (rearrangedArray: TransformedData[]) => {
    togglePhotoSelection({
      type: 'REARRANGE',
      multipleImages: rearrangedArray,
    });
  };
  const removeAllPhotos = () =>
    togglePhotoSelection({
      type: 'REMOVE_ALL',
    });

  const setSelectedPhotos = (data: UserMedia[]) => {
    selectedPhotos.clear();
    data.map((item) => {
      togglePhotoSelection({
        type: 'ADD',
        data: {
          cloudinary: item.photoUrl,
          local: item.photoUrl,
          status: 'success',
          uuid: item.userMediaId.toString(),
          id: item.userMediaId,
        } as TransformedData,
      });
    });
  };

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
      .map((photoData) => photoData);

    return cloudinaryList;
  };
  const getProfilePhoto = () => {
    const localProfilePhoto = Array.from(selectedPhotos.values())[0].local;
    return localProfilePhoto;
  };

  const getEditSelectedPhotosArray = () => {
    const cloudinaryList = Array.from(selectedPhotos.values())
      .filter(
        (photoData) =>
          'cloudinary' in photoData && photoData.status === 'success'
      )
      .map((photoData) => photoData);

    return cloudinaryList;
  };

  return {
    addPhoto,
    getProfilePhoto,
    getSelectedPhotosArray,
    getStatusArray,
    getEditSelectedPhotosArray,
    setSelectedPhotos,
    removePhoto,
    addMultiplePhotos,
    selectedPhotos,
    updatePhoto,
    removeAllPhotos,
    reArrangePhotos,
  };
};

const createInitialState = (initialState?: TransformedData[]) => {
  const transformedImageData = new Map<string, TransformedData>();
  if (initialState) {
    initialState.map((item) => transformedImageData.set(item.uuid, item));
  }
  return { selectedPhotos: transformedImageData };
};

const reducer = (
  state: { selectedPhotos: Map<string, TransformedData> },
  {
    type,
    data,
    multipleImages,
  }: {
    type:
      | 'ADD'
      | 'REMOVE'
      | 'UPDATE'
      | 'ADD_MULTIPLE'
      | 'REMOVE_ALL'
      | 'REARRANGE';
    data?: TransformedData | TransformedData;
    multipleImages?: TransformedData[];
  }
) => {
  const key = data?.uuid ?? '';

  switch (type) {
    case 'ADD':
      if (!data) return state;
      state.selectedPhotos.set(key, data);

      return { ...state };
    case 'REMOVE':
      state.selectedPhotos.delete(key);

      return { ...state };
    case 'UPDATE':
      if (!data) return state;
      state.selectedPhotos.set(key, data);
      return { ...state };
    case 'ADD_MULTIPLE':
      if (multipleImages) {
        for (const image of multipleImages) {
          const imageKey = image.uuid;
          state.selectedPhotos.set(imageKey, image);
        }
      }
      return { ...state };
    case 'REMOVE_ALL':
      state.selectedPhotos.clear();

      return { ...state };
    case 'REARRANGE':
      if (multipleImages) {
        state.selectedPhotos.clear();
        for (const image of multipleImages) {
          const imageKey = image.uuid;
          state.selectedPhotos.set(imageKey, image);
        }
      }
      return { ...state };
  }
};

export default useSelectedGalleryPhotos;
