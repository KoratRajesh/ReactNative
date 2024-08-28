import { useFetchInitData } from '@hooks';
import { Props } from './types';
import { RejectedPhotoWrapper } from '@navigation/flows/Common';

const RejectedPhotoUploadScreen = ({ navigation, route }: Props) => {
  console.log(route.params.onGalleryPress);
  const { data: initData } = useFetchInitData({
    select: (data) => ({
      isIncognitoEnabled: data.isIncognitoEnabled,
      isMovieTvMusicEnabledInOnboarding: data.isMovieTvMusicEnabledInOnboarding,
    }),
  });
  const navigateToCSChatRoom = (pic: string) => {
    navigation.navigate('CustomerSupportChat', {
      profilePic: pic,
    });
  };
  const { profilePics, canChallenge } = route.params;
  const navigateToNextScreen = (pic: string) => {
    if (initData?.isMovieTvMusicEnabledInOnboarding) {
      navigation.replace('WatchlistPreferences');
    } else {
      navigation.replace('Schmoozer', {
        profilePic: pic,
      });
    }
  };
  const navigatePhotoUplaod = () => {
    navigation.navigate('PhotoUpload', {
      incognitoStatus: false,
      showPicker: false,
    });
  };
  const navigateToIncognito = () => {
    navigation.navigate('Incognito');
  };
  return (
    <RejectedPhotoWrapper
      canChallenge={canChallenge}
      navigatePhotoUplaod={navigatePhotoUplaod}
      navigateToCSChat={navigateToCSChatRoom}
      navigateToIncognito={navigateToIncognito}
      navigateToNextScreen={navigateToNextScreen}
      profilePics={profilePics}
      setOperation={route.params.setOperation}
      onCameraPress={route.params.onCameraPress}
      onGalleryPress={route.params.onGalleryPress}
    />
  );
};

export default RejectedPhotoUploadScreen;
