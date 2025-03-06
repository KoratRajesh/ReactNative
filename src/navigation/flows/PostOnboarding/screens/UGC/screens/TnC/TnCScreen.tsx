import { ScreenFrame } from '@components';

import type { Props } from './types';
import { UgcGuidelinesWrapper } from '../../components';
import { useInitDataMutation } from '@hooks';

const TnCScreen = ({ navigation }: Props) => {
  const { mutate: initData } = useInitDataMutation();
  const onProceed = async () => {
    initData({ ugcTncAccepted: true });
    navigation.replace('MemeProfile', {
      canGoBack: false,
      firstUpload: true,
      openAddMeme: true,
    });
  };

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <ScreenFrame>
      <UgcGuidelinesWrapper
        forTncAccept
        screen="tnc"
        onHeaderButtonPress={navigateToPreviousScreen}
        onProceed={onProceed}
      />
    </ScreenFrame>
  );
};

export default TnCScreen;
