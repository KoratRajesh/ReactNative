import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Linking,
  Modal,
  PermissionsAndroid,
  Platform,
  Pressable,
  View,
} from 'react-native';

import * as Crypto from 'expo-crypto';

import {
  uploadImageToCloudinary,
  uploadInstagramImageToCloudinary,
} from '@api';
import {
  BottomMenuSheet,
  BottomMenuSheetRef,
  BottomSheet,
  BottomSheetRef,
  LoadingModal,
  StyledText,
} from '@components';

import { Image as PickerImage } from 'react-native-image-crop-picker';

import {
  InstagramMediaItem,
  useInstagramTokenQuery,
  useUserDetailsQuery,
  useUserMediaMutation,
} from '@hooks';
import { PhotoPicker } from '@navigation/flows/Onboarding/screens/PhotoUpload/components';
import { useSelectedGalleryPhotos } from '@navigation/flows/Onboarding/screens/PhotoUpload/hooks';
import { TransformedData } from '@navigation/flows/Onboarding/screens/PhotoUpload/types';
import {
  getProfilePicFromCamera,
  getProfilePicFromGallery,
  Logger,
  QueryKeyGenerator,
} from '@utils';

import { UserMedia, UserProfile } from '@types';
import { styles } from './styles';
import { SubmitProps } from './types';
import { PhotoTile } from './Components';
import SectionHeader from '../../SectionHeader';
import { AnalyticsManager, EventEnum } from '@managers';
import { useCameraPermission } from 'react-native-vision-camera';
import {
  getPermissionsAsync,
  requestPermissionsAsync,
} from 'expo-media-library';
import { useQueryClient } from '@providers';
import { InstagramPhotosScreen } from '@navigation/flows/Onboarding/screens';

const PhotoGallery = () => {
  const { mutateAsync } = useUserMediaMutation({});
  useInstagramTokenQuery({});
  const [isLoading, setIsLoading] = useState(false);

  const { data: userMedia = [], refetch } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });

  const { hasPermission, requestPermission } = useCameraPermission();

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomMenuSheetRef>(null);
  const client = useQueryClient();
  const [operation, setOperation] = useState<'ADD' | 'UPDATE'>('ADD');
  const [selectedPhoto, setSelectedPhoto] = useState<TransformedData>();
  const [isVisible, setIsVisible] = useState(false);
  const {
    selectedPhotos,
    addPhoto,
    removePhoto,
    updatePhoto,
    addMultiplePhotos,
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
    let status;
    if (Platform.OS === 'ios') {
      const permission = await getPermissionsAsync();
      status = permission.granted;
    } else {
      status = await PermissionsAndroid.check(
        'android.permission.READ_MEDIA_IMAGES'
      );
    }
    if (status) {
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
    } else {
      let status;
      if (Platform.OS === 'ios') {
        const permission = await requestPermissionsAsync();
        status = permission.granted;
      } else {
        const permission = await PermissionsAndroid.request(
          'android.permission.READ_MEDIA_IMAGES'
        );
        status = permission === 'granted';
      }
      if (status) {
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
      } else {
        Alert.alert(
          'This feature requires gallery access',
          'In phone settings, tap Schmooze and turn on gallery access',
          [
            {
              text: 'Not now',
            },
            {
              text: 'Open Settings',
              onPress: () => {
                Linking.openSettings();
              },
            },
          ]
        );
      }
    }
  };

  const cameraPress: () => void = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePictures,
      eventName: 'Camera Button',
    });
    if (hasPermission) {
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
    } else {
      const status = await requestPermission();
      if (!status) {
        Alert.alert(
          'This feature requires camera access',
          'In phone settings, tap Schmooze and turn on camera',
          [
            {
              text: 'Not now',
            },
            {
              text: 'Open Settings',
              onPress: () => {
                Linking.openSettings();
              },
            },
          ]
        );
      } else {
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
      }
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
      const data = await uploadImageToCloudinary({
        type: 'USER_PIC',
        base64: `data:${
          image.mime.startsWith('image') ? 'image/png' : 'video/mp4'
        };base64,${image.data}`,
        filePath: image.path,
      });
      if (!data) {
        return;
      }
      updatePhoto({
        local: image.path,
        status: 'success',
        cloudinary: data.url,
        publicId: data.publicId,
        uuid: selectedPhoto ? selectedPhoto.uuid : '',
      });
      onSubmit({ isUpdate: true, originalID: selectedPhoto?.id });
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
      const data = await uploadImageToCloudinary({
        type: 'USER_PIC',
        base64: `data:${
          image.mime.startsWith('image') ? 'image/png' : 'video/mp4'
        };base64,${image.data}`,
        filePath: image.path,
      });

      if (!data) return;
      addPhoto({
        local: image.path,
        status: 'success',
        cloudinary: data.url,
        publicId: data.publicId,
        uuid,
      });
      onSubmit({ isUpdate: false });
    } catch (error) {
      addPhoto({ local: '', status: 'failure', uuid });
    }
  };

  const addInstagramPhotos = async (list: InstagramMediaItem[]) => {
    const idMap = {} as Map<string, string>;
    addMultiplePhotos(
      list.map((item) => {
        const uuid = Crypto.randomUUID();
        idMap[item.id] = uuid;
        return {
          local: item.media_url,
          status: 'loading',
          cloudinary: item.media_url,
          externalId: item.id,
          externalSource: 'INSTAGRAM',
          uuid,
        };
      })
    );

    const requests = list.map((item) => {
      return uploadInstagramImageToCloudinary({
        item,
      });
    });

    const results = await Promise.all(requests);
    const data = results.map((item) => {
      return {
        local: item?.url,
        status: 'success',
        cloudinary: item?.url,
        externalId: item?.item.id,
        externalSource: 'INSTAGRAM',
        publicId: item?.publicId,
        uuid: idMap[item?.item.id ?? ''],
      } as TransformedData;
    });

    addMultiplePhotos(data);

    setTimeout(() => {
      onSubmit({ isUpdate: false });
    }, 1000);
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
        publicId: item.publicId,
        externalId: item.externalId,
        externalSource: item.externalSource,
      };
    }) as UserMedia[];
    const updateImageMap = imagesArray.map((item) => {
      const id =
        item.id === null ? 0 : item.id === originalID ? 0 : item.id ?? 0;

      return {
        mediaType: 'gallery',
        photoUrl: item.cloudinary,
        userMediaId: id,
        publicId: item.publicId,
        externalId: item.externalId,

        externalSource: item.externalSource,
      };
    }) as UserMedia[];
    setIsLoading(true);
    const res = await mutateAsync({
      userMedia: isUpdate ? updateImageMap : imageMap,
    });
    setIsLoading(false);
    await refetch();
    const humanFaceReviewState = res.data.human_face_review_state;
    setTimeout(() => {
      if (
        humanFaceReviewState === 'NO_HUMAN_FACE' ||
        humanFaceReviewState === 'PARTIAL_HUMAN_FACE' ||
        humanFaceReviewState === 'REJECTED'
      ) {
        client.setQueryData(
          QueryKeyGenerator.SelfUser(),
          (profile: UserProfile) => {
            return {
              ...profile,
              showBadPhotoBlocker: true,
            };
          }
        );
      }
    }, 500);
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
            onSelectPhoto={() => {
              setIsVisible(true);
            }}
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
      <Modal visible={isVisible}>
        <InstagramPhotosScreen
          isOnboarding={false}
          maxLimit={5 - userMedia.length}
          onClose={() => {
            setIsVisible(false);
          }}
          onPressSelect={(items) => {
            addInstagramPhotos(items);
            setIsVisible(false);
            bottomSheetRef.current?.dismiss();
          }}
        />
      </Modal>
    </View>
  );
};

export default PhotoGallery;
