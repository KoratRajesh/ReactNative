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
  const isUploadingFirstTime = user?.ugcUser.state === 'NO_UGC_MEME_UPLOADED';

  const { mutateAsync } = useInitDataMutation();
  const { getMemeFromGallery } = useUploadMemesFromGallery();

  const onProceed = async () => {
    const maxFiles = isUploadingFirstTime ? 1 : 4;
    await mutateAsync({ ugcTncAccepted: true });
    const images = await getMemeFromGallery({
      maxFiles,
      canUploadVideo: user?.ugcUser.permissions.uploads.video,
    });
    if (!images) return;

    navigation.replace('MemeTagging', { images: images?.slice(0, maxFiles) });
  };
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <ScreenFrame>
      <UgcGuidelinesWrapper
        screen="tnc"
        showHeader={false}
        onHeaderButtonPress={navigateToPreviousScreen}
        onProceed={onProceed}
      />
    </ScreenFrame>
  );
};

export default TnCScreen;
