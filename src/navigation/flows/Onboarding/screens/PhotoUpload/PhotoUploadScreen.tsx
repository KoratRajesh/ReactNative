import { useRef, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import { Image as PickerImage } from 'react-native-image-crop-picker';
import * as Crypto from 'expo-crypto';

import crashlytics from '@react-native-firebase/crashlytics';

import { dimensions } from '@foundation';

import { upload } from 'cloudinary-react-native';
import { Cloudinary } from '@cloudinary/url-gen';
import {
  Logger,
  getProfilePicFromCamera,
  getProfilePicFromGallery,
} from '@utils';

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

import { useUserDetailsMutation } from '@hooks';
import { useSelectedGalleryPhotos } from './hooks';

import type { Props, TransformedData } from './types';
import { UserMedia } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';
import { useProfileProgress } from '../../hooks';

const PhotoUploadScreen = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const { isLoading, mutateAsync } = useUserDetailsMutation();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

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
  } = useSelectedGalleryPhotos();
  const isImageUploadLoading = getStatusArray().includes('loading');

  const [showUserImages, setShowUserImages] = useState(false);

  const galleryPress: () => void = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPictures,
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
      crashlytics().recordError(error);
    }
  };

  const cameraPress: () => void = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPictures,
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
      crashlytics().recordError(error);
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
              cloudinary: response?.secure_url,
              uuid: selectedPhoto?.uuid ?? '',
            });
            AnalyticsManager.logEvent({
              eventType: EventEnum.OnboardingPictures,
              eventName: 'Pictures Uploaded - Cloudinary',
              properties: {
                imageUrl: response?.secure_url,
              },
            });
          } else {
            addPhoto({
              local: '',
              status: 'failure',
              uuid: selectedPhoto?.uuid ?? '',
            });
            crashlytics().recordError(new Error(error?.message));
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
      //   uuid: selectedPhoto?.uuid ?? '',
      // });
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
            AnalyticsManager.logEvent({
              eventType: EventEnum.OnboardingPictures,
              eventName: 'Pictures Uploaded - Cloudinary',
              properties: {
                imageUrl: response.secure_url,
              },
            });
            addPhoto({
              local: image.path,
              status: 'success',
              cloudinary: response.secure_url,
              uuid,
            });
          } else {
            crashlytics().recordError(new Error(error?.message));
            addPhoto({ local: '', status: 'failure', uuid });
          }
        },
      });
      // const imageUrl = await uploadImageToCloudinary({
      //   type: 'USER_PIC',
      //   base64: `data:${
      //     image.mime.startsWith('image') ? 'image/png' : 'video/mp4'
      //   };base64,${image.data}`,
      // });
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

  const increaseProgress = useProfileProgress(
    (state) => state.increaseProgress
  );

  const onSubmit = async () => {
    const imagesArray = await getSelectedPhotosArray();
    if (imagesArray.length <= 0) {
      return;
    }
    const imageMap = imagesArray.map((url) => {
      return { mediaType: 'gallery', photoUrl: url, userMediaId: 0 };
    }) as UserMedia[];
    await mutateAsync({ userMedia: imageMap });
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPictures,
      eventName: 'Pictures Updated - Backend',
      properties: {
        imagesArray,
      },
    });
    const profileImage = getProfilePhoto();
    navigation.navigate('Schmoozer', {
      profilePic: profileImage,
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingPictures,
      eventName: 'Pictures Continue Button',
    });
    increaseProgress();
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
                  selectedPhotos={selectedPhotos}
                  updatePhoto={onPressEditButton}
                  onPressPlusBotton={onPressPlusButton}
                />
              }
            >
              <PhotoPicker
                cameraPress={cameraPress}
                galleryPress={galleryPress}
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
            />
          </View>
        </BottomSheet>
        <BottomMenuSheet ref={menuSheetRef}>
          <MenuSheetContent
            onPressRemovePhoto={onPressRemovePhoto}
            onPressUpdatePhoto={onPressUpdatePhoto}
          />
        </BottomMenuSheet>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default PhotoUploadScreen;
