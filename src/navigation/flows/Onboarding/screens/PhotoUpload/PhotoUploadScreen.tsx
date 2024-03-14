import type { Props } from './types';
import { PhotoUploadWrapper } from '@navigation/flows/Common';

const PhotoUploadScreen = ({ navigation, route }: Props) => {
  const navigateToMediaPicker = ({
    maxLimit,
    onSelectPhotos,
    isOnboarding,
  }) => {
    navigation.navigate('MediaPicker', {
      maxLimit,
      onSelectPhotos,
      isOnboarding,
    });
  };

  const navigateToRejectedPhotoUpload = (
    canChallenge: boolean,
    profilePics: string[]
  ) => {
    navigation.navigate('RejectedPhotoUpload', {
      canChallenge,
      profilePics,
    });
  };
  const navigateToNextScreen = () => {
    navigation.navigate('Profession');
  };

  return (
    <PhotoUploadWrapper
      flow="onboarding"
      incognitoStatus={route.params.incognitoStatus}
      navigateToMediaPicker={navigateToMediaPicker}
      navigateToNextScreen={navigateToNextScreen}
      navigateToRejectedPhotoUpload={navigateToRejectedPhotoUpload}
    />
  );
};

export default PhotoUploadScreen;
