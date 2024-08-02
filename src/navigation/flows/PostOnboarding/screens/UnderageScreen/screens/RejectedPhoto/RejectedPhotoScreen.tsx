import { Props } from './types';
import { RejectedPhotoWrapper } from '@navigation/flows/Common';

const RejectedPhotoUploadScreen = ({ navigation, route }: Props) => {
  const navigateToCSChatRoom = () => {
    navigation.navigate('ChatMessages', { screen: 'CSChatMessagesList' });
  };
  const { profilePics, canChallenge } = route.params;
  const navigateBack = () => {
    if (navigation.canGoBack()) navigation.goBack();
  };
  const navigateToIncognito = () => {
    navigation.navigate('Incognito');
  };
  const navigateToNextScreen = () => {
    navigation.replace('MatchPreferencesInit');
  };

  return (
    <RejectedPhotoWrapper
      canChallenge={canChallenge}
      navigatePhotoUplaod={navigateBack}
      navigateToCSChat={navigateToCSChatRoom}
      navigateToIncognito={navigateToIncognito}
      navigateToNextScreen={navigateToNextScreen}
      profilePics={profilePics}
    />
  );
};

export default RejectedPhotoUploadScreen;
