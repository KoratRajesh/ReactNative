import { ScreenFrame } from '@components';
import {
  useFetchUgcProfile,
  useInitDataMutation,
  useUploadMemesFromGallery,
} from '@hooks';

import type { Props } from './types';
import { UgcGuidelinesWrapper } from '../../components';

const TnCScreen = ({ navigation }: Props) => {
  const { data: user } = useFetchUgcProfile({});

  const { mutateAsync } = useInitDataMutation();
  const { getMemeFromGallery } = useUploadMemesFromGallery();

  const onProceed = async () => {
    await mutateAsync({ ugcTncAccepted: true });
    const images = await getMemeFromGallery({
      maxFiles: 4,
      canUploadVideo: user?.ugcUser.permissions.uploads.video,
    });
    if (!images) return;

    navigation.replace('MemeTagging', { images: images?.slice(0, 4) });
  };
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <ScreenFrame>
      <UgcGuidelinesWrapper
        showHeader
        screen="tnc"
        onHeaderButtonPress={navigateToPreviousScreen}
        onProceed={onProceed}
      />
    </ScreenFrame>
  );
};

export default TnCScreen;
