import { ScreenFrame } from '@components';

import type { Props } from './types';
import { UgcGuidelinesWrapper } from '../../components';

const TnCScreen = ({ navigation }: Props) => {
  const onProceed = async () => {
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
        screen="tnc"
        onHeaderButtonPress={navigateToPreviousScreen}
        onProceed={onProceed}
      />
    </ScreenFrame>
  );
};

export default TnCScreen;
