import { useUserDetailsMutation } from '@hooks';
import { ProfilePicCardProps } from './types';
import { uploadImageToCloudinary } from '@api';
import { mapReviewStateToPicState } from '../../utils';
import {
  ProfilePicImageTile,
  ProfilePicMenu,
  ProfilePicStatusTile,
} from '../ProfilePic';
import { View } from 'react-native';
import { Image as PickerImage } from 'react-native-image-crop-picker';
import { styles } from './styles';

/** Includes only the profile pic and the logic related to that pic upload process. */
const ProfilePicCard = ({
  sourceUri,
  onComplete,
  onPicSelect,
}: ProfilePicCardProps) => {
  const userDetailsMutation = useUserDetailsMutation();
  console.log(sourceUri);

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

  return (
    <>
      <View style={styles.placeholderImageWrapper}>
        <ProfilePicImageTile sourceUri={sourceUri} />
      </View>
      <ProfilePicStatusTile picState={picState} style={styles.statusTile} />
      <ProfilePicMenu
        picState={picState}
        onImageUpload={saveImageUriAndUpload}
        onProcessComplete={onComplete}
      />
    </>
  );
};
export default ProfilePicCard;
