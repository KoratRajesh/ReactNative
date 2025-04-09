import { ScreenFrame } from '@components';

import type { Props } from './types';
import { UgcGuidelinesWrapper } from '../../components';
import { useInitDataMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const TnCScreen = ({ navigation }: Props) => {
  const { mutate: initData } = useInitDataMutation();
  const onProceed = async () => {
    initData({ ugcTncAccepted: true });
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGC,
      eventName: 'T&C accept button',
      properties: {
        user_type: 'normal',
      },
    });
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
