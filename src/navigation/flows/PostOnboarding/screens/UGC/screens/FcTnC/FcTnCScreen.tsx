import { LoadingModal, ScreenFrame } from '@components';
import type { Props } from './types';
import { FcUgcGuidelinesWrapper } from '../../components';
import {
  useFetchInitData,
  useFetchUgcProfile,
  useInitDataMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { Modal } from 'react-native';

const FcTnCScreen = ({ navigation, route }: Props) => {
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { refetch, isFetching } = useFetchUgcProfile({});
  const { mutate: initData } = useInitDataMutation({
    onSuccess: () => onSuccessNavigate(),
  });
  const onSuccessNavigate = async () => {
    await refetch();
    navigation.replace('MemeProfile', {
      canGoBack: false,
      firstUpload: true,
      openAddMeme: true,
    });
  };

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
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isFetching}
      >
        <LoadingModal />
      </Modal>
    </ScreenFrame>
  );
};

export default FcTnCScreen;
