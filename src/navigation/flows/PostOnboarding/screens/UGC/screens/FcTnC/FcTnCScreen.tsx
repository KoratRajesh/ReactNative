import { ScreenFrame } from '@components';
import type { Props } from './types';
import { FcUgcGuidelinesWrapper } from '../../components';
import { useFetchInitData, useInitDataMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const FcTnCScreen = ({ navigation, route }: Props) => {
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { mutate: initData } = useInitDataMutation();
  const onProceed = async () => {
    if (route.params?.showGuidelines && !config?.ugcTncAccepted) {
      initData({ ugcTncAccepted: true });
      AnalyticsManager.logEvent({
        eventType: EventEnum.UGC,
        eventName: 'T&C accept button',
        properties: {
          user_type: 'FC',
        },
      });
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
        screen={route.params?.showGuidelines ? 'guidelines' : 'tnc'}
        onHeaderButtonPress={navigateToPreviousScreen}
        onProceed={onProceed}
      />
    </ScreenFrame>
  );
};

export default FcTnCScreen;
