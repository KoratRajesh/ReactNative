import { LoadingModal, ScreenFrame } from '@components';

import type { Props } from './types';
import { UgcGuidelinesWrapper } from '../../components';
import { useFetchUgcProfile, useInitDataMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { Modal } from 'react-native';

const TnCScreen = ({ navigation }: Props) => {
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
    initData({ ugcTncAccepted: true });
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGC,
      eventName: 'T&C accept button',
      properties: {
        user_type: 'normal',
      },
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

export default TnCScreen;
