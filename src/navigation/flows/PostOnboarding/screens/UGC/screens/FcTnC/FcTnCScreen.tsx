import { ScreenFrame } from '@components';
import type { Props } from './types';
import { FcUgcGuidelinesWrapper } from '../../components';
import { useInitDataMutation } from '@hooks';

const FcTnCScreen = ({ navigation, route }: Props) => {
  const { mutate: initData } = useInitDataMutation();
  const onProceed = async () => {
    if (route.params?.showTnC) {
      initData({ ugcTncAccepted: true });
      navigation.replace('MemeProfile', {
        canGoBack: false,
        firstUpload: true,
        openAddMeme: true,
      });
    } else {
      navigateToPreviousScreen();
    }
  };

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <ScreenFrame>
      <FcUgcGuidelinesWrapper
        forTncAccept
        screen={!route.params?.showTnC ? 'tnc' : 'guidelines'}
        onHeaderButtonPress={navigateToPreviousScreen}
        onProceed={onProceed}
      />
    </ScreenFrame>
  );
};

export default FcTnCScreen;
