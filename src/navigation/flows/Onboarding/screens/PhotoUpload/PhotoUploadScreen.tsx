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

const PhotoUploadScreen = () => {
  const { top, bottom } = useSafeAreaInsets();
  // const { isLoading, mutateAsync } = useUserDetailsMutation();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const [showPicker, setShowPicker] = useState(true);
  const [picsList, setPicsList] = useState<string[]>([]);

  const galleryPress: () => void = async () => {
    try {
      const profilePic = await getProfilePicFromGallery();
      setShowPicker(false);
      bottomSheetRef.current?.close();
      await saveImageUriAndUpload(profilePic);
    } catch (error) {
      Logger.error({
        error: new Error('Failed to obtain profile pic', { cause: error }),
      });
    }
  };

  const cameraPress: () => void = async () => {
    try {
      const profilePic = await getProfilePicFromCamera();
      setShowPicker(false);
      bottomSheetRef.current?.close();
      await saveImageUriAndUpload(profilePic);
    } catch (error) {
      Logger.error({
        error: new Error('Failed to obtain profile pic', { cause: error }),
      });
    }
  };
  const addToPicsList = (imagePath: string) => {
    const emptyIndex = picsList.findIndex((item) => item === '');

    if (emptyIndex !== -1) {
      const updatedItems = [...picsList];
      updatedItems[emptyIndex] = imagePath;
      setPicsList(updatedItems);
    } else {
      setPicsList((prevItems) => [...prevItems, imagePath]);
    }
  };

  const saveImageUriAndUpload = async (image: PickerImage) => {
    // Reset mutation before performing it again.
    // userDetailsMutation.reset();

    // Use local image to display it immediately to the user.
    addToPicsList(image.path);

    // Upload image to cloudinary.
    const imageUrl = await uploadImageToCloudinary({
      type: 'USER_PIC',
      base64: `data:${image.mime};base64,${image.data}`,
    });
    console.log(imageUrl);

    // await userDetailsMutation.mutateAsync({ profilePhoto: imageUrl });
  };
  const onPressPlusBotton = () => bottomSheetRef.current?.present();

  const onSubmit = () => {
    console.log(picsList);
  };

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
              <StyledText style={styles.text} variant="c1">
                Spice up your profile with a killer pic and score more matches!
              </StyledText>
            </View>
            <Show
              when={showPicker}
              fallback={
                <PhotoRender
                  picsList={picsList}
                  setPicsList={setPicsList}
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
              // isDisabled
              // isLoading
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
