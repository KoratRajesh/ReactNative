import { useRef, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Image as PickerImage } from 'react-native-image-crop-picker';

import { dimensions } from '@foundation';

import {
  Logger,
  getProfilePicFromCamera,
  getProfilePicFromGallery,
} from '@utils';

import { uploadImageToCloudinary } from '@api';

import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  Experimental_Button as ExperimentalButton,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { ProfileProgressBar } from '../../components';
import { PhotoPicker, PhotoRender } from './components';

import { styles } from './styles';

import { useUserDetailsMutation } from '@hooks';
import { useSelectedGalleryPhotos } from './hooks';

import type { Props } from './types';
import { UserMedia } from '@types';

const PhotoUploadScreen = ({ navigation, route }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const { isLoading, mutateAsync, reset } = useUserDetailsMutation();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const {
    selectedPhotos,
    addPhoto,
    removePhoto,
    getSelectedPhotosArray,
    getStatusArray,
  } = useSelectedGalleryPhotos();
  const [showUserImages, setShowUserImages] = useState(false);

  const galleryPress: () => void = async () => {
    try {
      const profilePic = await getProfilePicFromGallery();
      bottomSheetRef.current?.close();
      await saveImageUriAndUpload(profilePic);
    } catch (error) {
      Logger.error({
        error: new Error('Failed to obtain profile pic', { cause: error }),
      });
    }
  };

  const isImageUploadLoading = getStatusArray().includes('loading');

  const cameraPress: () => void = async () => {
    try {
      const profilePic = await getProfilePicFromCamera();
      bottomSheetRef.current?.close();
      await saveImageUriAndUpload(profilePic);
    } catch (error) {
      Logger.error({
        error: new Error('Failed to obtain profile pic', { cause: error }),
      });
    }
  };

  const saveImageUriAndUpload = async (image: PickerImage) => {
    // Reset mutation before performing it again.
    reset();
    // Use local image to display it immediately to the user.

    addPhoto({
      local: image.path,
      status: 'loading',
    });
    setShowUserImages(true);
    // Upload image to cloudinary.
    try {
      const imageUrl = await uploadImageToCloudinary({
        type: 'USER_PIC',
        base64: `data:${image.mime};base64,${image.data}`,
      });
      addPhoto({
        local: image.path,
        status: 'success',
        cloudinary: imageUrl,
      });
    } catch (error) {
      addPhoto({ local: '', status: 'failure' });
    }

    // await userDetailsMutation.mutateAsync({ profilePhoto: imageUrl });
  };
  const onPressPlusBotton = () => bottomSheetRef.current?.present();

  const onSubmit = async () => {
    const { age, firstName } = route.params;
    const imagesArray = await getSelectedPhotosArray();
    const imageMap = imagesArray.map((url) => {
      return { photoUrl: url, userMediaId: 0 };
    }) as UserMedia[];
    await mutateAsync({ userMedia: imageMap });
    navigation.navigate('Schmoozer', {
      profilePic: imagesArray[0] as string,
      name: firstName,
      age,
    });
  };

  const isDisabled =
    selectedPhotos.size < 1 || isLoading || isImageUploadLoading;

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={[styles.contentWrapper, contentWrapperStyle]}>
          <ProfileProgressBar />
          <View style={styles.metaText}>
            <StyledText variant="h3">📷 Add photo with your face</StyledText>
            <StyledText variant="b2">
              Add at least 2 photos to continue. You can change these later
            </StyledText>
          </View>
          <View style={styles.innerWrapper}>
            <View style={styles.tagline}>
              <Image
                source={require('@images/Onboarding/ProfEdit.webp')}
                style={styles.taglineImage}
              />
              <StyledText numberOfLines={2} style={styles.text} variant="c1">
                Spice up your profile with a killer picture and score more
                matches!
              </StyledText>
            </View>
            <Show
              when={!showUserImages}
              fallback={
                <PhotoRender
                  removePhoto={removePhoto}
                  selectedPhotos={selectedPhotos}
                  onPressPlusBotton={onPressPlusBotton}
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
            <ExperimentalButton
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
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default PhotoUploadScreen;
