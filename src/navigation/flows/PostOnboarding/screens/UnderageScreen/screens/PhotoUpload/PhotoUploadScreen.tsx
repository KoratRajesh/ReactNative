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
    navigation.navigate('RejectedPhoto', {
      canChallenge,
      profilePics,
    });
  };
  const navigateToNextScreen = () => {
    navigation.navigate('Profession');
  };
  const navigateToCameraCapture = (callback: (uri: string) => void) => {
    navigation.navigate('CameraCapture', { compress: 0.9, callback: callback });
  };

  return (
    <PhotoUploadWrapper
      flow="underage"
      incognitoStatus={route.params.incognitoStatus}
      navigateToCameraCapture={navigateToCameraCapture}
      navigateToMediaPicker={navigateToMediaPicker}
      navigateToNextScreen={navigateToNextScreen}
      navigateToRejectedPhotoUpload={navigateToRejectedPhotoUpload}
      showPicker={false}
    />
  );
};

export default PhotoUploadScreen;
