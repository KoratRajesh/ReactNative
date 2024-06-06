import { UserMedia } from '@types';
import { useReducer } from 'react';
import type { TransformedData } from '../../types';

const useSelectedGalleryPhotos = (initialState?: TransformedData[]) => {
  const [{ selectedPhotos }, togglePhotoSelection] = useReducer(
    reducer,
    [],
    () => createInitialState(initialState)
  );

  const addPhoto = (photoData: TransformedData, addOnTop: boolean) => {
    console.log({ addOnTop });
    if (addOnTop) {
      togglePhotoSelection({
        type: 'ADD_ON_TOP',
        data: photoData,
      });
    } else {
      togglePhotoSelection({
        type: 'ADD',
        data: photoData,
      });
    }
  };

  const addMultiplePhotos = (
    photoData: TransformedData[],
    addOnTop: boolean
  ) => {
    if (addOnTop) {
      togglePhotoSelection({
        type: 'ADD_MULTIPLE_ON_TOP',
        data: photoData[0],
        multipleImages: photoData,
      });
    } else {
      togglePhotoSelection({
        type: 'ADD_MULTIPLE',
        data: photoData[0],
        multipleImages: photoData,
      });
    }
  };

  const removePhoto = (photoData: TransformedData) =>
    togglePhotoSelection({
      type: 'REMOVE',
      data: photoData,
    });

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
    console.log({ cloudinaryList: cloudinaryList.length });

    return cloudinaryList;
  };
  const getProfilePhoto = () => {
    const localProfilePhoto = Array.from(selectedPhotos.values())[0].local;
    return localProfilePhoto;
  };

  const getEditSelectedPhotosArray = () => {
    console.log({ selectedPhotos: selectedPhotos.values() });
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
      | 'ADD_ON_TOP'
      | 'ADD_MULTIPLE_ON_TOP';
    data?: TransformedData | TransformedData;
    multipleImages?: TransformedData[];
  }
): {
  selectedPhotos: Map<string, TransformedData>;
} => {
  const key = data?.uuid ?? '';

  switch (type) {
    case 'ADD': {
      if (!data) return state;
      const copy = new Map(state.selectedPhotos);
      state.selectedPhotos.clear();
      state.selectedPhotos.set(key, data);
      for (const [key, value] of copy) {
        state.selectedPhotos.set(key, value);
      }
      return { ...state };
    }
    case 'ADD_ON_TOP': {
      if (!data) return state;
      const newMap = new Map([[key, data], ...state.selectedPhotos]);
      for (const [key, value] of newMap) {
        console.log({ key, value });
        state.selectedPhotos.set(key, value);
      }

      return { ...state };
    }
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
    case 'ADD_MULTIPLE_ON_TOP': {
      const newMap = new Map<string, TransformedData>();
      if (multipleImages) {
        for (const image of multipleImages) {
          const imageKey = image.uuid;
          newMap.set(imageKey, image);
        }
      }
      state.selectedPhotos = new Map([...newMap, ...state.selectedPhotos]);

      return { ...state };
    }

    case 'REMOVE_ALL':
      state.selectedPhotos.clear();

      return { ...state };

    default:
      return state;
  }
};

export default useSelectedGalleryPhotos;
