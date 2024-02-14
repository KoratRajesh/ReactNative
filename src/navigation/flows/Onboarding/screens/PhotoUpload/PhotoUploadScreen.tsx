import { useFetchInitData } from '@hooks';
import type { Props } from './types';
import { PhotoUploadWrapper } from '@navigation/flows/Common';

const PhotoUploadScreen = ({ navigation, route }: Props) => {
  const { data: configData } = useFetchInitData({});
  const navigateToWatchlist = () => {
    navigation.navigate('WatchlistPreferences');
  };
  const navigateToSchmoozer = (pic: string) => {
    navigation.navigate('Schmoozer', { profilePic: pic });
  };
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
  const navigateToNextScreen = (profileImage: string) => {
    if (configData?.isMovieTvMusicEnabledInOnboarding) {
      navigateToWatchlist();
    } else {
      navigateToSchmoozer(profileImage);
    }
  };

  return (
    <PhotoUploadWrapper
      incognitoStatus={route.params.incognitoStatus}
      navigateToMediaPicker={navigateToMediaPicker}
      navigateToNextScreen={navigateToNextScreen}
      navigateToRejectedPhotoUpload={navigateToRejectedPhotoUpload}
    />
  );
};

export default PhotoUploadScreen;
