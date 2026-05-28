import { useCallback, useState } from 'react';
import * as Crypto from 'expo-crypto';
import usePhotoQuery from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/hooks/useSelectedGalleryPhotos/usePhotosQuery';
import { useUserMediaMutation } from '@hooks';
import { uploadImageToS3 } from '@api';
import { TransformedData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';
import { UserMedia } from '@types';
import { PostOnboardingFlowNavigationProp } from '@navigation/flows/PostOnboarding/types';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';

type UseQuickPhotoUploadProps = {
  userMedia: UserMedia[];
  u1PhotoCount: number;
  maxPhotos?: number;
};

const MAX_PHOTOS = 6;
export const useQuickPhotoUpload = ({
  userMedia,
  u1PhotoCount,
}: UseQuickPhotoUploadProps) => {
  const navigation = useNavigation<PostOnboardingFlowNavigationProp>();
  const [isLoading, setIsLoading] = useState(false);

  const { addMultiplePhotos, getSelectedPhotosArray } = usePhotoQuery({
    initialData: userMedia ?? [],
  });
  const { mutateAsync } = useUserMediaMutation({
    onSuccess: () => {
      Toast.show({
        type: 'successToast',
        text1: 'Your profile is updated.',
      });
    },
  });

  const onSubmit = useCallback(async () => {
    const imagesArray = getSelectedPhotosArray();
    if (imagesArray.length === 0) {
      return;
    }
    const imageMap = imagesArray.map((item) => {
      return {
        mediaType: 'gallery',
        photoUrl: item.cloudinary,
        userMediaId: item.id != null ? item.id : 0,
        publicId: item.publicId,
        externalId: item.externalId,
        externalSource: item.externalSource,
        caption: item.caption || null,
      };
    }) as UserMedia[];

    setIsLoading(true);
    await mutateAsync({ userMedia: imageMap, isOnboarding: false });
    setIsLoading(false);
  }, [getSelectedPhotosArray, mutateAsync]);

  const onAddPhotos = useCallback(async () => {
    navigation.navigate('MediaPicker', {
      isOnboarding: false,
      maxLimit: MAX_PHOTOS - u1PhotoCount,
      onSelectPhotos: async (photos: string[]) => {
        setIsLoading(true);
        const idMap: Map<string, string> = new Map();
        addMultiplePhotos(
          photos.map((item) => {
            const uuid = Crypto.randomUUID();
            idMap.set(item, uuid);
            return {
              local: item,
              status: 'loading',
              cloudinary: '',
              uuid,
            };
          })
        );

        const requests = photos.map((item) => {
          return uploadImageToS3({
            filePath: item,
            type: 'USER_PIC',
          });
        });

        const results = await Promise.all(requests);
        const data = results.map((item) => {
          const uuid = idMap.get(item?.filePath ?? '') ?? '';
          return {
            local: item?.url,
            status: 'success',
            cloudinary: item?.url,
            uuid,
          } as TransformedData;
        });

        addMultiplePhotos(data);
        setTimeout(() => {
          onSubmit();
        }, 1000);
      },
    });
  }, [addMultiplePhotos, navigation, u1PhotoCount, onSubmit]);

  return { isLoading, onAddPhotos };
};
