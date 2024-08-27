import { useFetchInitData } from '@hooks';
import type { Props } from './types';
import { PhotoUploadWrapper } from '@navigation/flows/Common';
import { Dispatch, SetStateAction } from 'react';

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
    profilePics: string[],
    onCameraPress: () => Promise<void>,
    onGalleryPress: () => Promise<void>,
    setOperation: Dispatch<SetStateAction<'ADD' | 'UPDATE'>>
  ) => {
    navigation.navigate('RejectedPhotoUpload', {
      canChallenge: canChallenge,
      profilePics,
      onCameraPress,
      onGalleryPress,
      setOperation,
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

  return (
    <PhotoUploadWrapper
      flow="onboarding"
      incognitoStatus={route.params.incognitoStatus}
      navigateToCameraCapture={navigateToCameraCapture}
      navigateToMediaPicker={navigateToMediaPicker}
      navigateToNextScreen={navigateToNextScreen}
      navigateToRejectedPhotoUpload={navigateToRejectedPhotoUpload}
      showPicker={route.params.showPicker}
    />
  );
};

export default PhotoUploadScreen;
