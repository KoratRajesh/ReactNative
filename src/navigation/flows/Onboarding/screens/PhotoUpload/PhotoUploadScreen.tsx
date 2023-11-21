import { useRef, useState } from 'react';
import {
  Alert,
  Linking,
  Modal,
  // Modal,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import { Image as PickerImage } from 'react-native-image-crop-picker';
import * as Crypto from 'expo-crypto';

import crashlytics from '@react-native-firebase/crashlytics';

import { dimensions } from '@foundation';

import { Logger, getProfilePicFromCamera } from '@utils';

import {
  uploadImageToCloudinary,
  uploadInstagramImageToCloudinary,
} from '@api';

import {
  BaseButton,
  BottomMenuSheet,
  BottomMenuSheetRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { ProfileProgressBar } from '../../components';
import { MenuSheetContent, PhotoPicker, PhotoRender } from './components';

import { styles } from './styles';

import {
  useUserMediaMutation,
  useFetchInitData,
  InstagramMediaItem,
} from '@hooks';

import { useSelectedGalleryPhotos } from './hooks';

import type { Props, TransformedData } from './types';
import { UserMedia } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';
import { useProfileProgress } from '../../hooks';
import { useCameraPermission } from 'react-native-vision-camera';

import InstagramPhotosScreen from '../InstagramPhotosScreen';
// import InstagramPhotosScreen from '../InstagramPhotosScreen.tsx/InstagramPhotosScreen';

const PhotoUploadScreen = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  // const { isLoading, mutateAsync } = useUserDetailsMutation();
  const { mutateAsync, isLoading } = useUserMediaMutation({});
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  const { data: isMovieTvMusicEnabledInOnboarding } = useFetchInitData({
    select: (data) => data.isMovieTvMusicEnabledInOnboarding,
  });

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const menuSheetRef = useRef<BottomMenuSheetRef>(null);

  const [operation, setOperation] = useState<'ADD' | 'UPDATE'>('ADD');
  const [selectedPhoto, setSelectedPhoto] = useState<TransformedData>();

  const {
    addPhoto,
    getProfilePhoto,
    getSelectedPhotosArray,
    getStatusArray,
    removePhoto,
    selectedPhotos,
    updatePhoto,
    addMultiplePhotos,
  } = useSelectedGalleryPhotos();
  const isImageUploadLoading = getStatusArray().includes('loading');

  const [showUserImages, setShowUserImages] = useState(false);

  const [isInstagramScreenVisible, setIsInstagramScreenVisible] =
    useState(false);

  const galleryPress: () => void = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPictures,
      eventName: 'Gallery Button',
    });
    openMediaPicker({ isUpdate: operation === 'UPDATE' ? true : false });
    bottomSheetRef.current?.close();
  };

  const openMediaPicker: ({ isUpdate }) => void = async ({ isUpdate }) => {
    if (isUpdate) {
      navigation.navigate('MediaPicker', {
        maxLimit: 1,
        onSelectPhotos: async (photos: string[]) => {
          const image = photos[0];
          updatePhoto({
            local: image,
            status: 'loading',
            uuid: selectedPhoto?.uuid ?? '',
          });
          setShowUserImages(true);
          // Upload image to cloudinary.
          try {
            const data = await uploadImageToCloudinary({
              type: 'USER_PIC',

              filePath: image,
            });
            if (!data) {
              return;
            }
            AnalyticsManager.logEvent({
              eventType: EventEnum.OnboardingPictures,
              eventName: 'Pictures Uploaded - Cloudinary',
              properties: {
                url: data.url,
              },
            });
            updatePhoto({
              local: image,
              status: 'success',
              cloudinary: data.url,
              uuid: selectedPhoto?.uuid ?? '',
              publicId: data.publicId,
            });
          } catch (error) {
            addPhoto({
              local: '',
              status: 'failure',
              uuid: selectedPhoto?.uuid ?? '',
            });
            crashlytics().recordError(error);
          }
        },
      });
    } else {
      const imagesArray = await getSelectedPhotosArray();
      navigation.navigate('MediaPicker', {
        maxLimit: 4 - imagesArray.length,
        onSelectPhotos: async (photos: string[]) => {
          const idMap = {} as Map<string, string>;
          // addMultiplePhotos()
          addMultiplePhotos(
            photos.map((item) => {
              const uuid = Crypto.randomUUID();
              idMap[item] = uuid;
              return {
                local: item,
                status: 'loading',
                cloudinary: '',

                uuid,
              };
            })
          );
          setShowUserImages(true);
          const requests = photos.map((item) => {
            return uploadImageToCloudinary({
              filePath: item,
              type: 'USER_PIC',
            });
          });

          const results = await Promise.all(requests);
          const data = results.map((item) => {
            return {
              local: item?.url,
              status: 'success',
              cloudinary: item?.url,
              publicId: item?.publicId,
              uuid: idMap[item?.filePath ?? ''],
            } as TransformedData;
          });

          addMultiplePhotos(data);

          // addPhoto({
          //   local: photos[0],
          //   status: 'loading',
          //   uuid,
          // });

          // // Upload image to cloudinary.
          // try {
          //   const data = await uploadImageToCloudinary({
          //     type: 'USER_PIC',
          //     base64: ``,
          //     filePath: photos[0],
          //   });

          //   if (!data) return;
          //   addPhoto({
          //     local: photos[0],
          //     status: 'success',
          //     cloudinary: data.url,
          //     publicId: data.publicId,
          //     uuid,
          //   });
          //   onSubmit({ isUpdate: false });
          // } catch (error) {
          //   addPhoto({ local: '', status: 'failure', uuid });
          // }
        },
      });
    }
  };

  const { hasPermission, requestPermission } = useCameraPermission();

  const cameraPress: () => void = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPictures,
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
        crashlytics().recordError(error);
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
          crashlytics().recordError(error);
        }
      }
    }
  };

  const uploadImageAndUpdate = async (image: PickerImage) => {
    updatePhoto({
      local: image.path,
      status: 'loading',
      uuid: selectedPhoto?.uuid ?? '',
    });
    setShowUserImages(true);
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
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingPictures,
        eventName: 'Pictures Uploaded - Cloudinary',
        properties: {
          url: data.url,
        },
      });
      updatePhoto({
        local: image.path,
        status: 'success',
        cloudinary: data.url,
        uuid: selectedPhoto?.uuid ?? '',
        publicId: data.publicId,
      });
    } catch (error) {
      addPhoto({
        local: '',
        status: 'failure',
        uuid: selectedPhoto?.uuid ?? '',
      });
      crashlytics().recordError(error);
    }
  };

  const saveImageUriAndUpload = async (image: PickerImage) => {
    const uuid = Crypto.randomUUID();
    addPhoto({
      local: image.path,
      status: 'loading',
      uuid,
    });
    setShowUserImages(true);
    try {
      const data = await uploadImageToCloudinary({
        type: 'USER_PIC',
        base64: '',
        filePath: image.path,
      });
      if (!data) {
        return;
      }
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingPictures,
        eventName: 'Pictures Uploaded - Cloudinary',
        properties: {
          imageUrl: data.url,
        },
      });
      addPhoto({
        local: image.path,
        status: 'success',
        cloudinary: data.url,
        publicId: data.publicId,
        uuid,
      });
    } catch (error) {
      crashlytics().recordError(error);
      addPhoto({ local: '', status: 'failure', uuid });
    }
  };
  const onPressPlusButton = () => {
    bottomSheetRef.current?.present();
    setOperation('ADD');
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPictures,
      eventName: 'Add Picture',
    });
  };
  const onPressEditButton = (data) => {
    setSelectedPhoto(data);
    menuSheetRef.current?.present();
  };

  const onPressUpdatePhoto = () => {
    menuSheetRef.current?.dismiss();
    setOperation('UPDATE');
    bottomSheetRef.current?.present();
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPictures,
      eventName: 'Edit Picture',
    });
  };

  const onPressRemovePhoto = () => {
    removePhoto(selectedPhoto!);
    menuSheetRef.current?.dismiss();
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPictures,
      eventName: 'Remove Picture',
    });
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
    setShowUserImages(true);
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
  };

  const increaseProgress = useProfileProgress(
    (state) => state.increaseProgress
  );

  const onSubmit = async () => {
    const imagesArray = await getSelectedPhotosArray();
    if (imagesArray.length <= 0) {
      return;
    }
    const imageMap = imagesArray.map((image) => {
      return {
        mediaType: 'gallery',
        photoUrl: image.cloudinary,
        userMediaId: 0,
        publicId: image.publicId ?? '',
        externalId: image.externalId,
        externalSource: image.externalSource,
      };
    }) as UserMedia[];
    const response = await mutateAsync({ userMedia: imageMap });
    if (
      response.data.human_face_review_state === 'APPROVED' ||
      response.data.human_face_review_state === 'UNDER_REVIEW'
    ) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingPictures,
        eventName: 'Pictures Updated - Backend',
        properties: {
          imagesArray,
        },
      });
      const profileImage = getProfilePhoto();
      if (isMovieTvMusicEnabledInOnboarding) {
        navigation.navigate('WatchlistPreferences');
      } else {
        navigation.navigate('Schmoozer', {
          profilePic: profileImage,
        });
      }
      AnalyticsManager.logEvent({
        eventType: EventEnum.OnboardingPictures,
        eventName: 'Pictures Continue Button',
      });
      increaseProgress();
    } else {
      navigation.navigate('RejectedPhotoUpload', {
        canChallenge:
          response.data.human_face_review_state === 'PARTIAL_HUMAN_FACE',
        profilePics: imageMap.map((im) => im.photoUrl),
      });
    }
  };

  const isDisabled =
    selectedPhotos.size < 1 || isLoading || isImageUploadLoading;

  return (
    <BottomSheetProvider>
      <ScreenFrame screenName="Onboarding">
        <View style={[styles.contentWrapper, contentWrapperStyle]}>
          <ProfileProgressBar />
          <View style={styles.metaText}>
            <StyledText variant="h3">📷 Add photo with your face</StyledText>
            <StyledText variant="b2">
              Add at least 1 photo to continue. You can change these later
            </StyledText>
          </View>
          <View style={styles.innerWrapper}>
            <View style={styles.tagline}>
              <FastImage
                source={require('@images/Onboarding/ProfEdit.webp')}
                style={styles.taglineImage}
              />
              <StyledText numberOfLines={2} style={styles.text} variant="c1-m">
                Spice up your profile with a killer picture and score more
                matches!
              </StyledText>
            </View>
            <Show
              when={!showUserImages}
              fallback={
                <PhotoRender
                  isOnboarding
                  selectedPhotos={selectedPhotos}
                  updatePhoto={onPressEditButton}
                  onPressPlusBotton={onPressPlusButton}
                />
              }
            >
              <PhotoPicker
                cameraPress={cameraPress}
                galleryPress={galleryPress}
                onSelectPhoto={() => {
                  setIsInstagramScreenVisible(true);
                }}
              />
            </Show>
          </View>
          <View style={[styles.buttonWrapper, buttonWrapperStyle]}>
            <BaseButton
              isDisabled={isDisabled}
              isLoading={isLoading}
              label={'Continue'}
              onPress={onSubmit}
            />
          </View>
        </View>
        <BottomSheet ref={bottomSheetRef}>
          <View style={styles.bottomSheet}>
            <StyledText>Add Photos from</StyledText>
            <PhotoPicker
              fromBottomSheet
              cameraPress={cameraPress}
              galleryPress={galleryPress}
              onSelectPhoto={() => {
                setIsInstagramScreenVisible(true);
              }}
            />
          </View>
        </BottomSheet>
        <BottomMenuSheet ref={menuSheetRef}>
          <MenuSheetContent
            onPressRemovePhoto={onPressRemovePhoto}
            onPressUpdatePhoto={onPressUpdatePhoto}
          />
        </BottomMenuSheet>
        <Modal visible={isInstagramScreenVisible}>
          <InstagramPhotosScreen
            isOnboarding
            maxLimit={4 - selectedPhotos.size}
            onClose={() => {
              setIsInstagramScreenVisible(false);
            }}
            onPressSelect={(items) => {
              addInstagramPhotos(items);
              setIsInstagramScreenVisible(false);
              bottomSheetRef.current?.dismiss();
            }}
          />
        </Modal>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default PhotoUploadScreen;
