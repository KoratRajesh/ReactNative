import { View } from 'react-native';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image as PickerImage } from 'react-native-image-crop-picker';

import { OutlinedText, ScreenFrame } from '@components';
import { dimensions } from '@foundation';

import { ProfileProgressBar } from '../../components';
import { ProfilePicCard } from './components';

import { styles } from './styles';

import type { Props } from './types';
import { useProfileProgress } from '../../hooks';
import { ProfilePicMenu } from './components/ProfilePic';
import { useUserDetailsMutation } from '@hooks';
import { uploadImageToCloudinary } from '@api';
import { mapReviewStateToPicState } from './utils';
import { Logger, getProfilePicFromGallery } from '@utils';

const ProfilePicFormScreen = ({ navigation }: Props) => {
  const [profilePicUri, setProfilePicUri] = useState<string>('');
  const { top, bottom } = useSafeAreaInsets();

  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  //   const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };
  const increaseProgress = useProfileProgress(
    (state) => state.increaseProgress
  );
  const userDetailsMutation = useUserDetailsMutation();

  const saveImageUriAndUpload = async (image: PickerImage) => {
    // Reset mutation before performing it again.
    userDetailsMutation.reset();

    // Use local image to display it immediately to the user.
    setProfilePicUri(image.path);

    // Upload image to cloudinary.
    const imageUrl = await uploadImageToCloudinary({
      type: 'USER_PIC',
      base64: `data:${image.mime};base64,${image.data}`,
    });

    await userDetailsMutation.mutateAsync({ profilePhoto: imageUrl });
  };

  /**
   * Picture is being uploaded only if the mutation is in loading state. Or when the
   * profile picture URI is available and mutation is idle (i.e. not started yet).
   */
  const picState =
    userDetailsMutation.isLoading ||
    (profilePicUri && userDetailsMutation.isIdle)
      ? 'uploading'
      : mapReviewStateToPicState(userDetailsMutation.data?.reviewState);

  const buttonHandler: () => void = async () => {
    try {
      const profilePic = await getProfilePicFromGallery();
      await saveImageUriAndUpload(profilePic);
    } catch (error) {
      Logger.error({
        error: new Error('Failed to obtain profile pic', { cause: error }),
      });
    }
  };

  const onProceed = () => {
    increaseProgress();
    navigation.navigate('NameGenderForm');
  };
  return (
    <ScreenFrame>
      <View style={[styles.contentWrapper, contentWrapperStyle]}>
        <View style={styles.profileText}>
          <OutlinedText shadowVariant="lg" variant="h2-pro">
            MY PROFILE
          </OutlinedText>
        </View>
        <ProfileProgressBar />
        <View style={styles.wrapper}>
          <ProfilePicCard
            buttonHandler={buttonHandler}
            picState={picState}
            sourceUri={profilePicUri}
          />
        </View>
        <View style={[styles.buttonWrapper, buttonWrapperStyle]}>
          <ProfilePicMenu
            buttonHandler={buttonHandler}
            picState={picState}
            onImageUpload={saveImageUriAndUpload}
            onProcessComplete={onProceed}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default ProfilePicFormScreen;
