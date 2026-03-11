import { Dispatch, SetStateAction } from 'react';

import { useUserDetailsQuery } from '@hooks';
import { PhotoUploadWrapper } from '@navigation/flows/Common';
import { config } from '../../NavigationConfig';
import type { Props } from './types';

const PhotoUploadScreen = ({ navigation, route }: Props) => {
  'use no memo';
  const { data: userData } = useUserDetailsQuery();
  const flowName = userData?.flowName;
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
  const navigateToNextScreen = () => {
    /* if (configData?.isMovieTvMusicEnabledInOnboarding) {
      navigation.navigate('ArtistPreferences');
    } else {
    }*/
    console.log('flowName', flowName, userData?.userMedia[0].photoUrl);
    navigation.navigate(config.PhotoUpload[flowName as string].screen, {
      profilePic: userData?.userMedia[0].photoUrl,
    });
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
