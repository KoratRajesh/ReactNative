import { useQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useQueryClient } from '@providers';

import { Logger, QueryKeyGenerator } from '@utils';
import { TransformedData as PhotosData } from '../../types';
import { UserMedia } from '@types';
import { useCallback } from 'react';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

export type QueryData = {
  selectedPhotos: Map<string, PhotosData>; // uuid -> photoData mapping
};
interface Options {
  initialData: UserMedia[];
}

const usePhotoQuery = ({ initialData }: Options) => {
  const queryClient = useQueryClient();
  const queryKey = QueryKeyGenerator.PhotoGallery();

  const photoQuery = useQuery({
    queryKey,
    queryFn: async ({ queryKey }) => {
      const previousData = queryClient.getQueryData<QueryData>(queryKey);

      // TODO: Handle de-duplication.
      if (previousData) {
        return previousData;
      } else {
        return setSelectedPhotos(initialData);
      }
    },
    enabled: true,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
    onError: () => {
      Logger.error({
        error: new Error('Failed to fetch swipeable memes'),
      });
    },
  });

  //   extraFunctions
  const addPhoto = (photoData: PhotosData, addOnTop?: boolean) => {
    queryClient.setQueryData<QueryData>(queryKey, (oldData: QueryData) => {
      if (addOnTop) {
        const uuid = photoData.uuid;
        const newMap = new Map<string, PhotosData>();
        newMap.set(photoData.uuid, photoData);
        oldData?.selectedPhotos.forEach((value, key) => {
          if (key !== uuid) newMap.set(key, value);
        });
        return { selectedPhotos: newMap };
      } else {
        const newSelectedPhotos = new Map(oldData?.selectedPhotos);
        newSelectedPhotos.set(photoData.uuid, photoData);
        return { selectedPhotos: newSelectedPhotos };
      }
    });
  };

  const addMultiplePhotos = (data: PhotosData[], addOnTop?: boolean) => {
    queryClient.setQueryData<QueryData>(queryKey, (oldData: QueryData) => {
      if (addOnTop) {
        const uuids = data.map((photoData) => photoData.uuid);
        const newMap = new Map<string, PhotosData>();
        data.forEach((photoData) => newMap.set(photoData.uuid, photoData));
        oldData?.selectedPhotos.forEach((value, key) => {
          if (!uuids.includes(key)) newMap.set(key, value);
        });
        return { selectedPhotos: newMap };
      } else {
        const newSelectedPhotos = new Map(oldData?.selectedPhotos);
        data.forEach((photoData) =>
          newSelectedPhotos.set(photoData.uuid, photoData)
        );
        return { selectedPhotos: newSelectedPhotos };
      }
    });
  };

  const removePhoto = (uuid: string) => {
    queryClient.setQueryData<QueryData>(queryKey, (oldData: QueryData) => {
      const newSelectedPhotos = new Map(oldData?.selectedPhotos);
      newSelectedPhotos.delete(uuid);
      return { selectedPhotos: newSelectedPhotos };
    });
  };

  const removeAllPhotos = () => {
    queryClient.setQueryData<QueryData>(queryKey, () => {
      const newSelectedPhotos = new Map();
      return { selectedPhotos: newSelectedPhotos };
    });
  };

  const replaceAllPhotos = (photos: Map<string, PhotosData>) => {
    queryClient.setQueryData<QueryData>(queryKey, () => {
      return { selectedPhotos: photos };
    });
  };

  const updatePhoto = (photoData: PhotosData) => {
    queryClient.setQueryData<QueryData>(queryKey, (oldData: QueryData) => {
      const newSelectedPhotos = new Map(oldData?.selectedPhotos);
      newSelectedPhotos.set(photoData.uuid, photoData);
      return { selectedPhotos: newSelectedPhotos };
    });
  };

  const getProfilePhoto = () => {
    // return the first item of the map
    const profilePhoto = queryClient.getQueryData<QueryData>(queryKey);
    if (!profilePhoto) return '';
    return profilePhoto?.selectedPhotos.values()[0]?.local ?? '';
  };
  const getSelectedPhotosArray = () => {
    // return the selected photos
    const data = queryClient.getQueryData<QueryData>(queryKey);
    if (!data) return [];
    const values = Array.from(data.selectedPhotos.values());
    const cloudinaryList = values
      .filter((photoData) => {
        const isSuccess =
          'cloudinary' in photoData && photoData.status === 'success';

        return isSuccess;
      })
      .map((photoData) => photoData);

    return cloudinaryList;
  };
  const getStatusArray = () => {
    const data = queryClient.getQueryData<QueryData>(queryKey);
    if (!data) return [];
    const statusList = Array.from(data.selectedPhotos.values()).map(
      (photoData) => photoData.status
    );

    return statusList;
  };
  const setSelectedPhotos = useCallback((data: UserMedia[]) => {
    const newSelectedPhotos: Map<string, PhotosData> = new Map();
    data.forEach((item) =>
      newSelectedPhotos.set(item.userMediaId.toString(), {
        cloudinary: item.photoUrl,
        local: item.photoUrl,
        status: 'success',
        uuid: item.userMediaId.toString(),
        id: item.userMediaId,
      })
    );
    return { selectedPhotos: newSelectedPhotos };
  }, []);

  return {
    ...photoQuery,
    addMultiplePhotos,
    addPhoto,
    getProfilePhoto,
    getSelectedPhotosArray,
    getStatusArray,
    removeAllPhotos,
    replaceAllPhotos,
    removePhoto,
    setSelectedPhotos,
    updatePhoto,
  };
};

export default usePhotoQuery;
export type { QueryData as PhotoQuery };
