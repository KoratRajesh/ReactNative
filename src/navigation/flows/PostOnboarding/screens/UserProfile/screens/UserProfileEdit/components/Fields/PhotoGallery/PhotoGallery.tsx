import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';

import * as Crypto from 'expo-crypto';

import {
  BottomMenuSheet,
  BottomMenuSheetRef,
  BottomSheet,
  BottomSheetRef,
  LoadingModal,
  StyledText,
} from '@components';

import { Image as PickerImage } from 'react-native-image-crop-picker';
import { upload } from 'cloudinary-react-native';
import { Cloudinary } from '@cloudinary/url-gen';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { PhotoPicker } from '@navigation/flows/Onboarding/screens/PhotoUpload/components';
import { useSelectedGalleryPhotos } from '@navigation/flows/Onboarding/screens/PhotoUpload/hooks';
import { TransformedData } from '@navigation/flows/Onboarding/screens/PhotoUpload/types';
import {
  getProfilePicFromCamera,
  getProfilePicFromGallery,
  Logger,
} from '@utils';

import { UserMedia } from '@types';
import { styles } from './styles';
import { SubmitProps } from './types';
import { PhotoTile } from './Components';
import SectionHeader from '../../SectionHeader';
import { AnalyticsManager, EventEnum } from '@managers';

const PhotoGallery = () => {
  const { mutateAsync } = useUserDetailsMutation();

  const [isLoading, setIsLoading] = useState(false);

  const { data: userMedia = [], refetch } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomMenuSheetRef>(null);

  const [operation, setOperation] = useState<'ADD' | 'UPDATE'>('ADD');
  const [selectedPhoto, setSelectedPhoto] = useState<TransformedData>();

  const {
    selectedPhotos,
    addPhoto,
    removePhoto,
    updatePhoto,

    getEditSelectedPhotosArray,
    setSelectedPhotos,
  } = useSelectedGalleryPhotos(
    userMedia.map((element) => {
      return {
        cloudinary: element.photoUrl,
        local: element.photoUrl,
        status: 'success',
        uuid: element.userMediaId.toString(),
        id: element.userMediaId,
      } as TransformedData;
    })
  );

  useEffect(() => {
    setSelectedPhotos(userMedia);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userMedia]);

  const galleryPress: () => void = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePictures,
      eventName: 'Gallery Button',
    });
    try {
      const profilePic = await getProfilePicFromGallery();
      bottomSheetRef.current?.close();
      if (operation === 'ADD') {
        await saveImageUriAndUpload(profilePic);
      } else {
        await uploadImageAndUpdate(profilePic);
      }
    } catch (error) {
      Logger.error({
        error: new Error('Failed to obtain profile pic', { cause: error }),
      });
    }
  };

  const cameraPress: () => void = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePictures,
      eventName: 'Camera Button',
    });
    try {
      const profilePic = await getProfilePicFromCamera();
      bottomSheetRef.current?.close();
      if (operation === 'ADD') {
        await saveImageUriAndUpload(profilePic);
      } else {
        await uploadImageAndUpdate(profilePic);
      }
    } catch (error) {
      Logger.error({
        error: new Error('Failed to obtain profile pic', { cause: error }),
      });
    }
  };

  const uploadImageAndUpdate = async (image: PickerImage) => {
    updatePhoto({
      local: image.path,
      status: 'loading',
      uuid: selectedPhoto ? selectedPhoto.uuid : '',
    });

    // Upload image to cloudinary.
    try {
      const cld = new Cloudinary({
        cloud: {
          cloudName: 'schmooze',
        },
        url: {
          secure: true,
        },
      });

      const options = {
        upload_preset: 'rwzwfavz-user-profile-pics',
        unsigned: true,
      };

      await upload(cld, {
        file: image.path,
        options: options,
        callback: (error, response) => {
          if (response) {
            updatePhoto({
              local: image.path,
              status: 'success',
              cloudinary: response?.url,
              uuid: selectedPhoto ? selectedPhoto.uuid : '',
            });
            onSubmit({ isUpdate: true, originalID: selectedPhoto?.id });
          } else {
            addPhoto({
              local: '',
              status: 'failure',
              uuid: selectedPhoto ? selectedPhoto.uuid : '',
            });
          }
          //.. handle response
        },
      });
      // const imageUrl = await uploadImageToCloudinary({
      //   type: 'USER_PIC',
      //   base64: `data:${
      //     image.mime.startsWith('image') ? 'image/png' : 'video/mp4'
      //   };base64,${image.data}`,
      // });
      // updatePhoto({
      //   local: image.path,
      //   status: 'success',
      //   cloudinary: imageUrl,
      //   uuid: selectedPhoto ? selectedPhoto.uuid : '',
      // });
      // onSubmit({ isUpdate: true, originalID: selectedPhoto?.id });
    } catch (error) {
      addPhoto({
        local: '',
        status: 'failure',
        uuid: selectedPhoto ? selectedPhoto.uuid : '',
      });
    }
  };

  const saveImageUriAndUpload = async (image: PickerImage) => {
    const uuid = Crypto.randomUUID();

    addPhoto({
      local: image.path,
      status: 'loading',
      uuid,
    });

    // Upload image to cloudinary.
    try {
      const cld = new Cloudinary({
        cloud: {
          cloudName: 'schmooze',
        },
        url: {
          secure: true,
        },
      });

      const options = {
        upload_preset: 'rwzwfavz-user-profile-pics',
        unsigned: true,
      };

      await upload(cld, {
        file: image.path,
        options: options,
        callback: (error, response) => {
          console.log(error);
          console.log(response);

          addPhoto({
            local: image.path,
            status: 'success',
            cloudinary: response?.url,
            uuid,
          });
          onSubmit({ isUpdate: false });
          //.. handle response
        },
      });
      // const imageUrl = await uploadImageToCloudinary({
      //   type: 'USER_PIC',
      //   base64: `data:${
      //     image.mime.startsWith('image') ? 'image/png' : 'video/mp4'
      //   };base64,${image.data}`,
      // });
    } catch (error) {
      addPhoto({ local: '', status: 'failure', uuid });
    }
  };
  const onPressPlusButton = () => {
    bottomSheetRef.current?.present();
    setOperation('ADD');
  };
  const onPressEditButton = (data) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePictures,
      eventName: 'Change Button',
    });
    setSelectedPhoto(data);
    setOperation('UPDATE');
    const photos = getEditSelectedPhotosArray();
    setTimeout(() => {
      const isFirstPhoto = photos[0].id === data.id;
      if (!isFirstPhoto) {
        menuSheetRef.current?.present();
      } else {
        bottomSheetRef.current?.present();
      }
    }, 0);
  };

  const onSubmit = async ({ isUpdate, originalID }: SubmitProps) => {
    const imagesArray = getEditSelectedPhotosArray();

    const imageMap = imagesArray.map((item) => {
      return {
        mediaType: 'gallery',
        photoUrl: item.cloudinary,
        userMediaId: item.id != null ? item.id : 0,
      };
    }) as UserMedia[];
    const updateImageMap = imagesArray.map((item) => {
      const id =
        item.id === null ? 0 : item.id === originalID ? 0 : item.id ?? 0;

      return {
        mediaType: 'gallery',
        photoUrl: item.cloudinary,
        userMediaId: id,
      };
    }) as UserMedia[];
    setIsLoading(true);
    await mutateAsync({ userMedia: isUpdate ? updateImageMap : imageMap });
    setIsLoading(false);
    refetch();
  };

  return (
    <View>
      <View style={styles.contentWrapper}>
        <SectionHeader
          heading="Add Photos"
          subHeading={'Add at least 1 photo or more'}
        />
        <View style={styles.innerWrapper}>
          <PhotoTile
            selectedPhotos={selectedPhotos}
            updatePhoto={onPressEditButton}
            onPressPlusBotton={onPressPlusButton}
          />
        </View>
      </View>
      <BottomSheet ref={bottomSheetRef}>
        <View style={styles.bottomSheet}>
          <StyledText variant="h4">Add Photos from</StyledText>
          <PhotoPicker
            fromBottomSheet
            cameraPress={cameraPress}
            galleryPress={galleryPress}
          />
        </View>
      </BottomSheet>
      <BottomMenuSheet ref={menuSheetRef}>
        <View>
          <Pressable
            style={styles.optionWrapper}
            onPress={() => {
              menuSheetRef.current?.dismiss();
              setOperation('UPDATE');
              bottomSheetRef.current?.present();
            }}
          >
            <StyledText style={styles.option} variant="b1-m">
              Update photo
            </StyledText>
          </Pressable>

          <View style={styles.divider} />

          {
            <Pressable
              style={styles.optionWrapper}
              onPress={() => {
                AnalyticsManager.logEvent({
                  eventType: EventEnum.EditProfilePictures,
                  eventName: 'Remove Button',
                });
                removePhoto(selectedPhoto!);
                menuSheetRef.current?.dismiss();
                setTimeout(() => {
                  onSubmit({ isUpdate: false });
                }, 1000);
              }}
            >
              <StyledText style={styles.deleteOption} variant="b1-m">
                Remove this photo
              </StyledText>
            </Pressable>
          }
        </View>
      </BottomMenuSheet>
      <Modal transparent animationType="fade" visible={isLoading}>
        <LoadingModal />
      </Modal>
    </View>
  );
};

export default PhotoGallery;
