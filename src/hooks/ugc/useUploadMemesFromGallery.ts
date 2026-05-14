import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { useFetchUgcProfile } from '@hooks';

type Props = {
  maxFiles?: number;
  multiSelection: boolean;
  onComplete: (images: { path: string; mime: string }[]) => void;
};

type NavigationProp =
  NativeStackNavigationProp<PostOnboardingFlowStackParamList>;

const useUploadMemesFromGallery = () => {
  const navigation = useNavigation<NavigationProp>();
  const { data: memeOfficerData } = useFetchUgcProfile({});

  const getMemeFromGallery = ({
    maxFiles = 4,
    multiSelection,
    onComplete,
  }: Props) => {
    const isUploadingFirstTime =
      memeOfficerData?.ugcUser.state === 'NO_UGC_MEME_UPLOADED';
    const limit = isUploadingFirstTime ? 1 : multiSelection ? maxFiles : 1;

    navigation.navigate('MediaPicker', {
      maxLimit: limit,
      isOnboarding: false,
      freestyleCrop: true,
      onSelectPhotos: (photos: string[]) => {
        const images = photos.map((uri) => ({ path: uri, mime: 'image/jpeg' }));
        onComplete(images);
      },
    });
  };

  return { getMemeFromGallery };
};

export default useUploadMemesFromGallery;
