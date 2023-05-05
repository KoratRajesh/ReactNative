import { useUserDetailsMutation } from '@hooks';
import { ProfilePicCardProps } from './types';
import { uploadImageToCloudinary } from '@api';
import { mapReviewStateToPicState } from '../../utils';
import {
  ProfilePicImageTile,
  ProfilePicMenu,
  ProfilePicStatusTile,
} from '../ProfilePic';
import { Pressable, View } from 'react-native';
import { Image as PickerImage } from 'react-native-image-crop-picker';
import { styles } from './styles';
import { Logger, getProfilePicFromGallery } from '@utils';
import { useEffect } from 'react';

/** Includes only the profile pic and the logic related to that pic upload process. */
const ProfilePicCard = ({
  sourceUri,
  onComplete,
  onPicSelect,
}: ProfilePicCardProps) => {
  const userDetailsMutation = useUserDetailsMutation();

  const saveImageUriAndUpload = async (image: PickerImage) => {
    // Reset mutation before performing it again.
    userDetailsMutation.reset();

    // Use local image to display it immediately to the user.
    onPicSelect(image.path);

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
    userDetailsMutation.isLoading || (sourceUri && userDetailsMutation.isIdle)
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
  useEffect(() => {
    console.log('reached here');
  }, []);

  return (
    <>
      <Pressable onPress={buttonHandler}>
        <View style={styles.placeholderImageWrapper}>
          <ProfilePicImageTile sourceUri={sourceUri} />
        </View>
      </Pressable>
      <ProfilePicStatusTile picState={picState} style={styles.statusTile} />
      <ProfilePicMenu
        buttonHandler={buttonHandler}
        picState={picState}
        onImageUpload={saveImageUriAndUpload}
        onProcessComplete={onComplete}
      />
    </>
  );
};
export default ProfilePicCard;
