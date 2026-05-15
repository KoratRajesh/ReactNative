import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Modal, View } from 'react-native';
import {
  BottomSheet,
  BottomSheetRef,
  BackWithShaftIcon,
  MenuHorizontalIcon,
  OutlinedText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import type { Props } from './types';
import MemeProfileOptionsModal from '../MemeProfileOptionsModal';
import {
  CreateHandleBottomSheet,
  UploadsDiscontinuedSheet,
} from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components';
import {
  useFetchInitData,
  useFetchUgcProfile,
  useInitDataMutation,
  useUgcDiscontinueNoticeMutation,
  useUgcProfileMutation,
} from '@hooks';
import MemePrivacySheet from '../../../MemeTagging/components/MemePrivacySheet';
import Toast from 'react-native-toast-message';
import { AnalyticsManager, EventEnum } from '@managers';

const Header = ({
  navigateToPrevScreen,
  tabIndex,
  hasMeme,
  hasMemeDataLoaded,
}: Props) => {
  const { data: ugcUser } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
  });

  const { mutateAsync } = useUgcProfileMutation({});

  const [privacySettings, setPrivacySettings] = useState<Set<number>>(
    new Set()
  );

  const [hasChangedUsername, setHasChangedUsername] = useState(false);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const editHandleRef = useRef<BottomSheetRef>(null);
  const privacySheetRef = useRef<BottomSheetRef>(null);
  const uploadsDiscontinuedSheetRef = useRef<BottomSheetRef>(null);
  const [isSheetPresented, setIsSheetPresented] = useState(false);

  const presentEditHandleSheet = () => {
    setHasChangedUsername(false);
    closeModal();
    editHandleRef.current?.present();
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMyMemeScreen,
      eventName: 'Edit handle',
      properties: {
        section: tabIndex === 0 ? 'Profile' : 'Memeverse',
      },
    });
  };

  const presentPrivacySheet = () => {
    closeModal();
    privacySheetRef.current?.present();
  };

  const closeModal = () => setIsModalVisible(false);
  const openModal = () => setIsModalVisible(true);

  const onPressMoreOptions = () => {
    openModal();
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMyMemeScreen,
      eventName: 'More option',
      properties: {
        section: tabIndex === 0 ? 'Profile' : 'Memeverse',
      },
    });
  };

  const onSuccess = () => {
    setHasChangedUsername(true);
    editHandleRef.current?.dismiss();
    closeModal();
  };

  const onDismissBottomSheet = () => {
    if (!hasChangedUsername) {
      openModal();
    }
  };

  const onChange = useCallback(
    (id: number) => {
      const newPrivacySettings = new Set(privacySettings);
      if (newPrivacySettings.has(id)) {
        if (privacySettings.size === 1) {
          Toast.show({
            bottomOffset: 64,
            position: 'bottom',
            type: 'infoToast',
            props: {
              text1: `Select at least one to continue`,
              bgColor: colors.common.black,
            },
          });
        }
        newPrivacySettings.delete(id);
      } else {
        newPrivacySettings.add(id);
      }
      setPrivacySettings(newPrivacySettings);
    },
    [privacySettings]
  );
  const isDismissingRef = useRef(false);
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const discontinuedSheetShown = !!config?.ugcDiscontinuedSheetShown;

  const { mutate: initData } = useInitDataMutation();
  const { mutate: discontinueNotice } = useUgcDiscontinueNoticeMutation({});

  const updateNoticeAsShown = useCallback(() => {
    initData({ ugcDiscontinuedSheetShown: true });
  }, [initData]);

  const onDismissUploadsDiscontinuedSheet = useCallback(() => {
    if (isDismissingRef.current) return;
    isDismissingRef.current = true;
    setIsSheetPresented(false);
    uploadsDiscontinuedSheetRef.current?.dismiss();
    discontinueNotice({});
    updateNoticeAsShown();
  }, [discontinueNotice, updateNoticeAsShown]);

  useEffect(() => {
    if (discontinuedSheetShown || !hasMemeDataLoaded) return;
    if (hasMeme) {
      setIsSheetPresented(true);
      uploadsDiscontinuedSheetRef.current?.present();
    }
  }, [discontinuedSheetShown, hasMeme, hasMemeDataLoaded]);

  console.log(isSheetPresented, 'isSheetPresented');
  useEffect(() => {
    if (isSheetPresented) {
      const backAction = () => true;
      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction
      );
      return () => backHandler.remove();
    }
  }, [isSheetPresented]);

  const onDismissPrivacySheet = () => {
    if (privacySettings.size === 0) {
      privacySheetRef.current?.present();
      Toast.show({
        bottomOffset: 64,
        position: 'bottom',
        type: 'infoToast',
        props: {
          text1: `Select at least one to continue`,
          bgColor: colors.common.black,
        },
      });
      return;
    }
    mutateAsync({
      payload: { defaultPublishSections: Array.from(privacySettings) },
    });
  };

  useEffect(() => {
    if (ugcUser && ugcUser.defaultPublishSections) {
      ugcUser.defaultPublishSections.forEach((tag) => {
        setPrivacySettings((prev) => {
          const setCopy = new Set(prev);
          setCopy.add(tag);
          return setCopy;
        });
      });
    }
  }, [ugcUser]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.titleWrapper}>
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[5]} />}
          onPress={navigateToPrevScreen}
        />
        <OutlinedText variant="h2-pro">Your Memes</OutlinedText>
      </View>
      <View style={styles.moreButton}>
        <TopNavIconButton
          icon={
            <MenuHorizontalIcon
              color={colors.primary.yaleBlue}
              size={dimensions[5]}
            />
          }
          onPress={onPressMoreOptions}
        />
      </View>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isModalVisible}
      >
        <MemeProfileOptionsModal
          presentEditHandleSheet={presentEditHandleSheet}
          presentPrivacySheet={presentPrivacySheet}
          onClose={closeModal}
        />
      </Modal>
      <BottomSheet
        ref={editHandleRef}
        snapPoints={['36%']}
        onDismiss={onDismissBottomSheet}
      >
        <CreateHandleBottomSheet
          handle={ugcUser?.handleName ?? ''}
          onSuccess={onSuccess}
        />
      </BottomSheet>
      <BottomSheet
        ref={privacySheetRef}
        enablePanDownToClose={privacySettings.size > 0}
        pressBehaviour={privacySettings.size > 0 ? 'close' : 'none'}
        onDismiss={onDismissPrivacySheet}
      >
        <MemePrivacySheet
          privacySettings={privacySettings}
          scope="global"
          onChange={onChange}
        />
      </BottomSheet>
      <BottomSheet
        ref={uploadsDiscontinuedSheetRef}
        autoClose={false}
        enablePanDownToClose={false}
        pressBehaviour={'none'}
      >
        <UploadsDiscontinuedSheet
          onDismiss={onDismissUploadsDiscontinuedSheet}
        />
      </BottomSheet>
    </View>
  );
};

export default Header;
