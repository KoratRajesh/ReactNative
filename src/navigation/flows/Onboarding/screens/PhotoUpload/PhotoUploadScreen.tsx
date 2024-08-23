import { useFetchInitData } from '@hooks';
import type { Props } from './types';
import { PhotoUploadWrapper } from '@navigation/flows/Common';

const PhotoUploadScreen = ({ navigation, route }: Props) => {
  const { data: configData } = useFetchInitData({});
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
  const navigateToNextScreen = (pic: string) => {
    if (configData?.isMovieTvMusicEnabledInOnboarding) {
      navigation.navigate('WatchlistPreferences');
    } else {
      navigation.navigate('Schmoozer', {
        profilePic: pic,
      });
    }
  };

  const navigateToCameraCapture = (callback: (uri: string) => void) => {
    navigation.navigate('CameraCapture', { callback: callback });
  };
  const navigateToCSChatRoom = (pic: string) => {
    navigation.navigate('CustomerSupportChat', {
      profilePic: pic,
    });
  };

  const navigateToIncognito = () => {
    navigation.navigate('Incognito');
  };

  return (
    <PhotoUploadWrapper
      flow="onboarding"
      incognitoStatus={route.params.incognitoStatus}
      navigateToCSChatRoom={navigateToCSChatRoom}
      navigateToCameraCapture={navigateToCameraCapture}
      navigateToIncognito={navigateToIncognito}
      navigateToMediaPicker={navigateToMediaPicker}
      navigateToNextScreen={navigateToNextScreen}
      navigateToRejectedPhotoUpload={navigateToRejectedPhotoUpload}
      showPicker={route.params.showPicker}
    />
  );
};

export default PhotoUploadScreen;
