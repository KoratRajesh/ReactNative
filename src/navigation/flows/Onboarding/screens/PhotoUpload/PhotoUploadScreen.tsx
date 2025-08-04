import { Dispatch, SetStateAction } from 'react';

import { PhotoUploadWrapper } from '@navigation/flows/Common';
import type { Props } from './types';
import { useFetchInitData } from '@hooks';

const PhotoUploadScreen = ({ navigation, route }: Props) => {
  const { data: configData } = useFetchInitData({});
  const navigateToMediaPicker = ({
    maxLimit,
    onSelectPhotos,
    isOnboarding,
  }) => {
    navigation.navigate('MediaPickerOnboarding', {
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
  const navigateToNextScreen = () => {
    if (configData?.isMovieTvMusicEnabledInOnboarding) {
      navigation.navigate('ArtistPreferences');
    } else {
      navigation.navigate('Prompts');
    }
  };

  const navigateToCameraCapture = (callback: (uri: string) => void) => {
    navigation.navigate('CameraCaptureOnboarding', { callback: callback });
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
